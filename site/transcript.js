import { voiceSettings, resolveTranscript } from "./voices.js"
import { setupMatch } from "./match.js"

const $ = (id) => document.getElementById(id)
const people = new Map([
  [
    "mira",
    {
      name: "Mira",
      role: "Storage",
      voice: "tide",
      note: "Round bowls and a tilted e",
      distinct: "A forward lean and a looped l",
    },
  ],
  [
    "owen",
    {
      name: "Owen",
      role: "Testing",
      voice: "keel",
      note: "Flat shoulders and a square o",
      distinct: "Straight sides and clipped corners",
    },
  ],
  [
    "lea",
    {
      name: "Lea",
      role: "Release",
      voice: "quill",
      note: "Short serifs and a looped g",
      distinct: "Long stems and broad serifs",
    },
  ],
])

// The source range, including its exact text, comes from a selection.
// The handoff includes a quotation of a quotation from the release lead.
const data = resolveTranscript([
  {
    id: "store",
    author: "mira",
    parts: ["The restore is complete. I checked the database, but I haven’t opened the photos yet."],
  },
  {
    id: "test",
    author: "owen",
    parts: ["The gallery is still empty. I found 36 missing files in ", { text: "uploads/" }, "."],
  },
  {
    id: "lead",
    author: "lea",
    parts: [
      "Mira wrote “",
      { text: "The restore is complete.", quote: { id: "store", part: 0, start: 0 } },
      "” That covers the database. Owen reports “",
      { text: "The gallery is still empty.", quote: { id: "test", part: 0, start: 0 } },
      "” I’m keeping the incident open.",
    ],
  },
  {
    id: "note",
    author: "mira",
    parts: [
      "I restored the records in the first pass. Lea’s update included Owen’s finding, “",
      { text: "The gallery is still empty.", quote: { id: "lead", part: 3, start: 0 } },
      "” I found a separate archive for the photos.",
    ],
  },
  {
    id: "task",
    author: "mira",
    parts: [
      "Lea made the call. “",
      { text: "I’m keeping the incident open.", quote: { id: "lead", part: 4, start: 2 } },
      "” I’ll restore the photo archive next. Owen will check the gallery before we reopen it.",
    ],
  },
])
const byId = new Map(data.map((t) => [t.id, t]))
// Set the large sample from the same attributed words as the conversation.
const excerpts = new Map(
  data.flatMap((turn) => turn.runs.filter((run) => run.chain.length).map((run) => [run.speaker, run])),
)
let focus = "all",
  mode = "distinct",
  display = "thread"
function make(tag, cls, text) {
  const el = document.createElement(tag)
  el.className = cls
  if (text != null) el.textContent = text
  return el
}
function asSpeaker(el, speaker) {
  if (speaker) el.dataset.speaker = speaker
  return el
}
function prose(turn, cite = null) {
  const paragraph = make("p", "spoken")
  turn.runs.forEach((run, i) => {
    const el = asSpeaker(make(run.literal ? "code" : "span", "", run.text), run.speaker)
    if (cite?.part === i) {
      el.replaceChildren(
        run.text.slice(0, cite.start),
        make("mark", "", run.text.slice(cite.start, cite.end)),
        run.text.slice(cite.end),
      )
    }
    if (run.chain.length && !cite) {
      const ref = run.chain.at(-1)
      const link = make("a", "citation")
      link.href = "#source-" + ref.id
      link.setAttribute("aria-haspopup", "dialog")
      link.setAttribute("aria-label", run.text + " Open original by " + people.get(run.speaker).name)
      link.title = "Read " + people.get(run.speaker).name + "’s original"
      link.onclick = (e) => {
        e.preventDefault()
        openSource(run, turn)
      }
      link.append(el)
      paragraph.append(link)
    } else paragraph.append(el)
  })
  return paragraph
}
function label(turn) {
  const who = people.get(turn.author)
  const head = make("div", "speaker-line")
  const name = asSpeaker(make("button", "byline", who.name), turn.author)
  name.title = "Follow " + who.name
  name.setAttribute("aria-label", "Follow " + who.name)
  name.onclick = () => {
    const target = focus === turn.author ? "all" : turn.author
    document.querySelector('[data-person="' + target + '"]').click()
  }
  head.append(name, make("span", "", who.role))
  return head
}
function openSource(run, turn) {
  const steps = run.chain.slice().reverse()
  const source = byId.get(steps[0].id)
  const path = [...steps.map((s) => byId.get(s.id)), turn]
  $("sourcePath").textContent = path.map((t) => people.get(t.author).name).join(" → ")
  const list = $("sourceWords")
  list.replaceChildren()
  for (const ref of steps) {
    const item = byId.get(ref.id)
    const copy = make("div", "entry")
    copy.append(label(item), prose(item, ref))
    list.append(copy)
  }
  $("origin").textContent = "Original by " + people.get(source.author).name
  renderVoices()
  $("sourceDialog").showModal()
}
function showStory() {
  const compare = display === "sideBySide"
  $("voiceQuote").hidden = compare
  $("voiceCompare").hidden = !compare
  if (compare) {
    $("voiceStory").textContent =
      "Give all three speakers the same words. Type a line of your own, then switch the voices off and back on."
    return
  }
  const quote = excerpts.get(focus === "all" ? "owen" : focus)
  asSpeaker($("voiceQuote"), quote.speaker).textContent = "“" + quote.text + "”"
  const handoff = display === "handoff"
  const stories = {
    mira: handoff
      ? "Mira wrote the handoff. In her first message she had only checked the database. Whose words made her look again?"
      : "Mira checked the database. Her words keep their shape inside Lea’s reply. Open the quote to see what Mira hadn’t checked yet.",
    owen: handoff
      ? "Mira wrote these notes. Open the first quote to trace Owen’s words through Lea’s reply and into Mira’s handoff."
      : "Owen wrote it. Lea quoted him. Find the same letters in her reply, then follow them into Handoff.",
    lea: handoff
      ? "Look under Next steps. Mira quotes Lea’s decision in Lea’s own lettering. Open the quote to read the whole reply."
      : "Lea has the last word. Switch to Handoff to see what happens when Mira quotes that decision.",
  }
  $("voiceStory").textContent =
    mode === "off"
      ? "The names are still here. Turn on Distinct and watch what happens to Owen’s words when someone quotes him."
      : stories[quote.speaker]
}
function renderVoices() {
  showStory()
  for (const el of document.querySelectorAll("[data-speaker]")) {
    const person = people.get(el.dataset.speaker)
    const audible = focus === "all" || focus === el.dataset.speaker
    if (el.classList.contains("byline"))
      el.setAttribute("aria-pressed", mode !== "off" && focus === el.dataset.speaker)
    el.style.fontFeatureSettings = voiceSettings(person.voice, audible ? mode : "off")
  }
  const selected = people.get(focus)
  const voice = selected?.voice
  $("voiceSummary").textContent =
    mode === "off"
      ? "Everyone uses the same letterforms."
      : selected
        ? selected.name +
          " · " +
          voice[0].toUpperCase() +
          voice.slice(1) +
          " · " +
          (mode === "distinct" ? selected.distinct : selected.note)
        : mode === "initials"
          ? "Only word openings carry the voice."
          : mode === "distinct"
            ? "A pen stroke, square corners and book serifs."
            : "The original voices differ in just a few strokes."
  for (const b of document.querySelectorAll("[data-person]")) {
    const signature = b.querySelector(".signature")
    if (signature)
      signature.style.fontFeatureSettings = voiceSettings(people.get(b.dataset.person).voice, mode)
    b.setAttribute("aria-pressed", b.dataset.person === focus && mode !== "off")
  }
  for (const b of document.querySelectorAll("[data-density]"))
    b.setAttribute("aria-pressed", b.dataset.density === mode)
}
export function transcript(buttons) {
  for (const turn of data.slice(0, 3)) {
    const row = make("div", "entry")
    row.id = "source-" + turn.id
    row.append(label(turn), prose(turn))
    $("thread").append(row)
  }
  $("handoff").append(
    label(data[3]),
    make("h3", "", "Recovery notes"),
    prose(data[3]),
    make("h4", "", "Next steps"),
    prose(data[4]),
  )
  for (const [id, who] of people) {
    const b = make("button", "")
    b.dataset.person = id
    const voice = who.voice[0].toUpperCase() + who.voice.slice(1)
    b.append(make("span", "", who.name))
    const sample = make("span", "signature", "ag")
    sample.setAttribute("aria-hidden", "true")
    b.prepend(sample)
    b.setAttribute("aria-label", "Follow " + who.name + " in " + voice)
    $("speakers").append(b)
    const row = make("div", "entry")
    const title = make("div", "speaker-line")
    title.append(make("strong", "", who.name), make("span", "", voice))
    row.append(title, asSpeaker(make("p", "voiceLine"), id))
    $("lineList").append(row)
  }
  const sample = $("repeat")
  sample.oninput = () => {
    for (const el of document.querySelectorAll(".voiceLine"))
      el.textContent = sample.value || sample.placeholder
  }
  sample.oninput()
  $("defaultLine").onclick = () => {
    sample.value = sample.defaultValue
    sample.oninput()
  }
  buttons("view", (v) => {
    display = v
    for (const id of ["thread", "handoff", "sideBySide"]) $(id).hidden = id !== display
    renderVoices()
    $("threadHint").textContent =
      display === "sideBySide"
        ? "Type a sentence to compare the three voices."
        : display === "handoff"
          ? "Open the first quote to trace it through two messages."
          : "Open an underlined quote to see the original."
  })
  buttons("person", (id) => {
    focus = id
    if (mode === "off") mode = "distinct"
    renderVoices()
  })
  buttons("density", (v) => {
    mode = v
    if (v === "off") focus = "all"
    renderVoices()
  })
  $("closeSource").onclick = () => $("sourceDialog").close()
  $("sourceDialog").onclick = (e) => {
    if (e.target === $("sourceDialog")) $("sourceDialog").close()
  }
  $("voicePx").oninput = () => {
    const px = $("voicePx").value
    $("voiceSize").textContent = px + " px"
    document.documentElement.style.setProperty("--voice-px", px + "px")
    $("voicePx").style.setProperty("--fill", ((px - 14) / 10) * 100 + "%")
  }
  $("voicePx").oninput()
  setupMatch()
  renderVoices()
}
