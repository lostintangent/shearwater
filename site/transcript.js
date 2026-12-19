import { resolveTranscript } from "./quotes.js"

const $ = (id) => document.getElementById(id)

// The source range, including its exact text, comes from a selection.
// A quoted sentence in Mira’s message passes through Lea’s reply.
const photos = resolveTranscript([
  { id: "question", author: "You", parts: ["Can I see my photos again?"] },
  {
    id: "store",
    author: "Mira",
    to: "Lea",
    parts: ["The restore is complete. I checked the database, but I haven’t opened the photos yet."],
  },
  {
    id: "test",
    author: "Owen",
    to: "Lea",
    parts: ["The gallery is still empty. I found 36 missing files in ", { text: "uploads/" }, "."],
  },
  {
    id: "lead",
    author: "Lea",
    to: "you",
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
    author: "Mira",
    to: "Lea",
    parts: [
      "I restored the records in the first pass. Lea’s update included Owen’s finding, “",
      { text: "The gallery is still empty.", quote: { id: "lead", part: 3, start: 0 } },
      "” I found a separate archive for the photos.",
    ],
  },
  {
    id: "task",
    author: "Mira",
    to: "you",
    parts: [
      "Lea made the call. “",
      { text: "I’m keeping the incident open.", quote: { id: "lead", part: 4, start: 2 } },
      "” I’ll restore the photo archive next. Owen will check the gallery before we reopen it.",
    ],
  },
])
const byId = new Map(photos.map((t) => [t.id, t]))

function element(tag, text) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  return node
}

function photoMessage(turn, highlight) {
  const article = element("article")
  if (!highlight) article.id = "source-" + turn.id
  if (turn.to) article.dataset.to = turn.to
  const name = element("h3", turn.author)
  if (turn.to) name.append(element("span", " to " + turn.to))
  const body = element("div")
  const paragraph = element("p")
  turn.runs.forEach((run, index) => {
    const { text } = run
    if (highlight?.part === index) {
      const { start, end } = highlight
      paragraph.append(text.slice(0, start), element("mark", text.slice(start, end)), text.slice(end))
    } else if (!highlight && run.chain.length) {
      const link = element("a", text)
      link.className = "citation"
      link.href = "#source-" + run.chain.at(-1).id
      link.setAttribute("aria-haspopup", "dialog")
      link.setAttribute("aria-label", text + " Open original by " + run.speaker)
      link.onclick = (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        openSource(run, turn)
      }
      paragraph.append(link)
    } else {
      paragraph.append(run.literal ? element("code", text) : text)
    }
  })
  body.append(paragraph)
  article.append(name, body)
  return article
}

// The audience belongs to the message, even when it quotes someone else.
function typeset(container) {
  const enabled =
    document.querySelector('[data-replies="shearwater"]').getAttribute("aria-pressed") === "true"
  for (const body of container.querySelectorAll('article[data-to="you"] > div')) {
    body.classList.toggle("shearwater-reply", enabled)
  }
}

function openSource(run, turn) {
  const steps = run.chain.slice().reverse()
  const messages = steps.map((s) => byId.get(s.id))
  $("sourcePath").textContent = [...messages, turn].map((t) => t.author).join(" → ")
  $("sourceWords").replaceChildren(...messages.map((message, i) => photoMessage(message, steps[i])))
  $("origin").textContent = "Original by " + messages[0].author
  typeset($("sourceWords"))
  $("sourceDialog").showModal()
}

export function transcript(buttons, range) {
  $("photos").replaceChildren(...photos.map((turn) => photoMessage(turn)))
  buttons("replies", () => typeset($("conversation")))
  $("closeSource").onclick = () => $("sourceDialog").close()
  $("sourceDialog").onclick = (e) => {
    if (e.target === $("sourceDialog")) $("sourceDialog").close()
  }
  function choose(topic) {
    $("exchange").value = topic
    for (const id of ["requests", "photos"]) {
      $(id).hidden = $(id + "Note").hidden = topic !== id
    }
  }
  const current = () => ($("exchange").value === "photos" ? "photos" : "replies")
  $("exchange").onchange = () => {
    choose($("exchange").value)
    history.replaceState(null, "", "#" + current())
  }
  $("messagePx").oninput = () => {
    const control = $("messagePx")
    $("messageSize").textContent = control.value + " px"
    document.documentElement.style.setProperty("--message-size", control.value + "px")
    range(control)
  }
  $("messageLeading").oninput = () => {
    const control = $("messageLeading")
    const value = (control.value / 100).toFixed(2)
    $("messageSpacing").textContent = value
    document.documentElement.style.setProperty("--message-spacing", value)
    control.setAttribute("aria-valuetext", value)
    range(control)
  }
  $("messagePx").oninput()
  $("messageLeading").oninput()
  typeset($("conversation"))
  choose("requests")
  return { choose, current }
}
