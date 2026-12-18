import { voiceSettings } from "./voices.js"

const $ = (id) => document.getElementById(id)
const voices = ["tide", "keel", "quill"]
const phrases = [
  ["I found the missing folder.", "Can you open the first photo?"],
  ["We can start the review.", "I’ll go through the changes."],
  ["The link works again.", "I checked on my phone."],
  ["The build just finished.", "Let’s try a fresh install."],
  ["I left a note in the draft.", "The new version looks good."],
  ["Everything is ready.", "I’ll send you the report."],
  ["The search was slow.", "It feels faster now."],
  ["I updated the example.", "Can you check that line?"],
  ["The page is still loading.", "I see an empty window."],
  ["I read the new comments.", "Can we keep the last edit?"],
  ["I checked the latest run.", "The tests are green."],
  ["The file is in the archive.", "I’ll make a copy here."],
]

function shuffled(values) {
  const items = [...values]
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

// Every condition gets all three speakers. Shuffle the words independently
// and deal new positions for every trial, with no hints until the end.
export function rounds() {
  const texts = shuffled(phrases)
  return shuffled(
    ["full", "distinct"].flatMap((mode) =>
      voices.map((voice) => ({
        mode,
        voice,
        words: texts.pop(),
        options: shuffled(voices),
      })),
    ),
  )
}

export function setupMatch() {
  const dialog = $("voiceMatch")
  const step = $("matchStep")
  const replies = $("replies")
  let trials, index, hits

  function show() {
    const trial = trials[index]
    const size = $("voiceSize").textContent
    $("matchRound").hidden = !trial
    $("matchResult").hidden = !!trial
    replies.replaceChildren()
    if (trial) {
      step.textContent = `${index + 1} of ${trials.length} · ${size}`
      const { mode, voice, words, options } = trial
      const prompt = $("matchPrompt")
      prompt.textContent = words[0]
      prompt.style.fontFeatureSettings = voiceSettings(voice, mode)
      for (const [i, speaker] of options.entries()) {
        const button = document.createElement("button")
        const letter = document.createElement("span")
        letter.textContent = "ABC"[i]
        const answer = document.createElement("span")
        answer.className = "spoken"
        answer.textContent = words[1]
        answer.style.fontFeatureSettings = voiceSettings(speaker, mode)
        button.append(letter, answer)
        button.onclick = (event) => {
          if (event.detail > 1) return
          if (speaker === voice) hits[mode]++
          index++
          show()
        }
        replies.append(button)
      }
    } else {
      step.textContent = `Six replies · ${size}`
      $("originalScore").textContent = hits.full + " / 3"
      $("distinctScore").textContent = hits.distinct + " / 3"
    }
    dialog.scrollTop = 0
    step.focus({ preventScroll: true })
  }

  async function start() {
    if (!dialog.open) dialog.showModal()
    $("matchResult").hidden = $("matchRound").hidden = true
    step.textContent = "Loading the voices…"
    try {
      const loaded = await document.fonts.load('18px "Shearwater Text"')
      if (!loaded.length) throw Error("Missing text font")
    } catch {
      step.textContent = "Shearwater Text couldn’t load. Reconnect and try again."
      return
    }
    if (!dialog.open) return
    trials = rounds()
    index = 0
    hits = { full: 0, distinct: 0 }
    show()
  }
  $("matchVoices").onclick = $("matchAgain").onclick = start
  $("closeMatch").onclick = () => dialog.close()
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close()
  }
}
