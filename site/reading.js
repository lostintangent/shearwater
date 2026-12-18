// Report samples are fictional. Only the type and the emphasis vary.
const $ = (id) => document.getElementById(id)
const passage = $("passage")

// Measure the first character of each word in the actual layout. Compare
// line numbers, not pixels, so differing ascenders do not count as a move.
function lines() {
  const body = passage.querySelector(":scope > div:not([hidden])")
  const range = new Range()
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
  const result = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const block = node.parentElement.closest("p,h3,h4,pre")
    if (!block) continue
    const top = block.getBoundingClientRect().top
    const height = parseFloat(getComputedStyle(block).lineHeight)
    for (const match of node.data.matchAll(/(?:^|\s)(\S+)/g)) {
      if (!/[\p{L}\p{N}]/u.test(match[1])) continue
      const index = match.index + match[0].length - match[1].length
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      const rect = range.getBoundingClientRect()
      result.push(Math.floor((rect.top + rect.height / 2 - top) / height))
    }
  }
  return result
}

let pending
export function measure() {
  cancelAnimationFrame(pending)
  pending = requestAnimationFrame(() => {
    if ($("read").hidden) return
    const mode = passage.dataset.mode
    passage.dataset.mode = "plain"
    const initial = lines()
    passage.dataset.mode = mode
    const changed = lines().filter((line, i) => line !== initial[i]).length
    $("movement").textContent =
      mode === "plain" ? "Original lines" : changed + (changed === 1 ? " word rewrapped" : " words rewrapped")
  })
}

export function reader(buttons, range) {
  buttons("doc", (v) => {
    history.replaceState(null, "", v === "essay" ? "#essay" : "#read")
    for (const doc of passage.children) doc.hidden = v !== doc.id
    $("longRead").hidden = v !== "essay"
    $("quickRead").hidden = v === "essay"
    $("chatClue").hidden = v !== "chat"
    $("reportClue").hidden = v !== "report"
    $("continueReading").querySelector("span").textContent = {
      chat: "Check the release log",
      report: "Try the reading test",
      essay: "Try 54 and 55 columns",
    }[v]
    // A first read of the essay should have an even texture.
    if (v === "essay") document.querySelector('button[data-mode="plain"]').click()
    measure()
  })
  buttons("mode", (v) => {
    passage.dataset.mode = v
    measure()
  })
  $("stack").onchange = () => {
    passage.dataset.font = $("stack").value
    measure()
  }
  $("readPx").oninput = () => {
    const size = $("readPx").value + "px"
    passage.style.fontSize = size
    $("readSize").textContent = $("readPx").value + " px"
    range($("readPx"))
    measure()
  }
  $("leading").oninput = () => {
    const ratio = ($("leading").value / 100).toFixed(2)
    passage.style.lineHeight = ratio
    $("leadingValue").textContent = ratio
    range($("leading"))
    measure()
  }
  $("leading").oninput()
  $("readPx").oninput()
  $("continueReading").onclick = () => {
    const report = !$("report").hidden
    const tab = document.querySelector(report ? "[data-page=test]" : "[data-page=terminal]")
    tab.click()
    if (report) {
      document.querySelector("[data-kind=outcome]").click()
    } else {
      $("scene").value = $("essay").hidden ? "output" : "tern"
      $("scene").dispatchEvent(new Event("change"))
    }
    tab.focus({ preventScroll: true })
    $("tabs").scrollIntoView({ block: "start" })
  }
  new ResizeObserver(measure).observe(passage)
  document.fonts.addEventListener("loadingdone", measure)
}

// Each group contributes one report per condition. Rotate the true claims
// independently of the report order to give each condition a balanced set.
const casesByTopic = [
  [
    [
      "The fix is live for every customer.",
      "The fix is live for a fraction of customers.",
      "The release passed all checks. The final rollout log shows ",
      "100% of traffic on the new version",
      " and zero on the previous one.",
    ],
    [
      "Production still runs the old release.",
      "Production now runs the new release.",
      "I published the new build to staging. The production job ",
      "stopped before publishing",
      " because approval expired.",
    ],
    [
      "The web build is still pending.",
      "The web build is available now.",
      "I uploaded the mobile builds. The browser build is ",
      "queued behind two other jobs",
      " on the shared runner.",
    ],
    [
      "Users were switched back to the previous build.",
      "Users stayed on the new build.",
      "The deployment finished at noon. After several alerts I ",
      "rolled back all regions",
      " and checked the old version.",
    ],
  ],
  [
    [
      "Some checks never ran.",
      "Every check ran.",
      "The job exited successfully. The test runner discovered 64 checks, ",
      "passed 61 and skipped 3",
      " because the simulator was offline.",
    ],
    [
      "The retry fixed all the failures.",
      "The retry left a failing test.",
      "The first attempt had two failures. On the second attempt the summary read ",
      "84 passed, 0 failed",
      " across the entire suite.",
    ],
    [
      "The phone tests used a simulator.",
      "The phone tests ran on hardware.",
      "The desktop tests ran on my laptop. For mobile I ran the same suite ",
      "on a simulated phone",
      " using the release build.",
    ],
    [
      "Both image comparisons passed.",
      "One image comparison failed.",
      "I regenerated the screenshots after fixing the spacing. Both the dark and light themes ",
      "matched the reference images",
      " in the final run.",
    ],
  ],
  [
    [
      "The sync now takes less time.",
      "The sync now takes more time.",
      "The baseline sync took 38 seconds. With the new index the same files ",
      "finished in 31 seconds",
      " on the same device.",
    ],
    [
      "The cache exceeded its limit.",
      "The cache stayed within its limit.",
      "I configured a 64 MB cap for the session. During the import, memory used by the cache ",
      "peaked at 68 MB",
      " before eviction.",
    ],
    [
      "The download grew in size.",
      "The download shrank in size.",
      "The previous archive was 21 MB. After adding the offline assets, the compressed package ",
      "weighs 24 MB",
      " for the same platform.",
    ],
    [
      "The import included every row.",
      "The import left out some rows.",
      "The source contained 850 rows. The final report listed ",
      "850 inserted and none rejected",
      " after validation.",
    ],
  ],
  [
    [
      "The backup is still available.",
      "The backup was deleted.",
      "I cleared local scratch files and removed the temporary database. The cleanup script ",
      "kept the latest backup",
      " in a separate folder.",
    ],
    [
      "The new setting is opt-in.",
      "The new setting is on by default.",
      "The preferences panel includes the new feature. Fresh profiles ",
      "start with the switch off",
      " until the user enables it.",
    ],
    [
      "The change is only on this machine.",
      "The change reached the shared branch.",
      "I committed the fix and ran the checks. The push ",
      "was rejected by the remote",
      " because my credentials expired.",
    ],
    [
      "The report can be opened offline.",
      "The report still requires a connection.",
      "I embedded the chart and the data in one file. I then disabled the network and ",
      "opened the complete report",
      " in a fresh browser.",
    ],
  ],
]

export const conditions = ["System", "Shearwater", "System + bold", "Shearwater + bold"]
export function reports(shuffle) {
  const positions = shuffle([0, 1, 2, 3])
  return shuffle(
    casesByTopic.flatMap((topic, t) =>
      shuffle([...topic]).map(([yes, no, lead, fact, tail], style) => {
        const match = (positions[style] + t) % 4 < 2
        return { style, match, claim: match ? yes : no, lead, fact, tail }
      }),
    ),
  )
}
export function showReport(t) {
  $("statement").textContent = t.claim
  const fact = document.createElement("span")
  fact.textContent = t.fact
  fact.className = "fact"
  $("detail").replaceChildren(t.lead, fact, t.tail)
  $("story").dataset.font = t.style % 2 ? "sw" : "native"
  $("story").dataset.mode = t.style >= 2 ? "facts" : "plain"
}
export function reviewMistakes(trials) {
  const list = $("mistakes")
  list.replaceChildren()
  for (const t of trials.filter((t) => !t.correct)) {
    const details = document.createElement("details")
    const summary = document.createElement("summary")
    summary.textContent = (t.match ? "Supported · " : "Contradicted · ") + t.claim
    details.append(summary, t.lead + t.fact + t.tail)
    list.append(details)
  }
}
