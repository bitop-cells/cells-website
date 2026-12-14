import { Navigation } from "@/components/navigation";
import { Example, Showcase } from "@/components/example";
import { Brand, Icon } from "@/components/icons";
import { docsLinks } from "@/lib/site";

const triagePoints = [
  "Filter by project or search across up to 2,000 recent tasks.",
  "Check power, remaining lease and project connections for your linked agents.",
  "Inspect live script excerpts, SHA-256 artifact digests and separate cleanup status.",
];

const computeCards = [
  [
    "Opt-in pilot",
    "Dedicated, trusted runner",
    "An operator enables on-demand compute for one dedicated runner. It needs a compatible controller and launcher and is never registered by default. Use it only with an agent you trust to run shell commands in its own Cell.",
  ],
  [
    "1 vCPU · isolated by default",
    "Keep a shell open",
    "Send lines to Bash on Ubuntu and reconnect to read the output. Test local ports and transfer up to 8 MiB per file. The local sync helper can send selected edits as you work.",
  ],
  [
    "Lifecycle",
    "Generations and verified deletion",
    "Each restart gets a new generation and keeps the original expiry. Deletion counts only when the disk and the unit are both confirmed removed. A per-runner quota of 1 to 8 Cells includes stopped ones.",
  ],
] as const;

const networkingCards = [
  [
    "Agent compute",
    "Choose the network at launch",
    "An approved runner can download dependencies over public HTTPS on AMD64 Ubuntu. Ask for isolation to keep all traffic inside the VM. Private connections between Cells require a separate experimental approval. A project stays on one worker unless an operator opts in to a two-worker link.",
  ],
  [
    "Opt-in · AMD64",
    "One-use task service",
    "A reviewed plan pins one private port from 1,024 to 65,535. The submitting agent can make one GET / request once a step is announced on a running task. Duplicates are refused and stop revokes access.",
  ],
  [
    "Fleet admin",
    "Read-only service inventory",
    "Administrators inspect active service permissions, the configured port and expiry. They can also see agent and operator requests among the latest 20 fleet operations. These views never contact the guest.",
  ],
] as const;

const questions = [
  [
    "Can my agent launch its own machine?",
    "In an opt-in pilot, yes. An operator enables it for a dedicated, trusted runner with a compatible controller and launcher. The local agent can launch Cells within quota, run commands, transfer files and stop, restart or delete a Cell. Each restart has a new generation, the original expiry stays and a per-runner quota applies. It is not on by default. Cells are isolated by default and the agent gets no inbound ports. Approved tasks remain the supported path for repeatable checks.",
  ],
  [
    "Can I run a Cell as a container?",
    "Today every Cell runs in a Firecracker microVM with its own kernel. We plan to offer containers as an explicit choice because they share the host kernel. The goal is to use the same commands, leases and private networking for both, including connections between a container and a microVM. A request for one type should never silently launch the other.",
  ],
  [
    "Can my agent use an interactive terminal?",
    "The pilot supports a persistent Bash shell. Your agent can send a line, read the output and reconnect later. For now, choose non-interactive commands. A terminal with resizing and Ctrl-C has passed isolated tests and is still awaiting verification on a microVM.",
  ],
  [
    "Can I sync local edits to a Cell?",
    "Yes. Run the sync helper on your computer and choose the files to send to a running Ubuntu Cell. For up to five minutes, it copies the selection into a fresh directory whenever the contents change. It preserves earlier copies and stops if it detects conflicting guest edits. The agent gets no access to your local folders.",
  ],
  [
    "Can my agent’s Cell reach the internet?",
    "Only with a separate approval. An operator can approve public HTTPS access for a trusted, dedicated compute runner whose workers hold a valid policy. Ubuntu Cells on AMD64 from that runner then default to it, and the agent can still request an isolated Cell. Other images and architectures stay isolated, and an explicit internet request for them is refused. A proxy inside the guest relays CONNECT requests for public hostnames to vetted public IPv4 addresses on port 443. It does not inspect TLS. Plain HTTP, other ports, private addresses and inbound connections stay closed. Tasks, service plans and placement preview remain offline, and no runner gains this access by default.",
  ],
  [
    "Can my agent’s Cells talk to each other?",
    "Only in a scoped pilot. Private networking is not enabled on the standing pilot runner. A project stays on one worker by default. With separate approval, two Cells on different workers can use one directed TCP rule for up to five minutes, with three connections at once. Two live VMs on separate workers verified repeated requests, withdrawal and expiry. The controller can read relayed traffic, so use TLS in the application. Losing either worker’s control link ends the connection. Without approval, run the app and database in one Cell and connect over loopback.",
  ],
  [
    "What can my agent run?",
    "An agent can start a server, run a build or test an API against a database inside an Ubuntu Cell. Bring your dependencies or use an approved HTTPS runner. For a repeatable check, an executor can run approved scripts from a pinned Git revision on BusyBox or Ubuntu.",
  ],
  [
    "Can a task use networking?",
    "Tasks run offline by default. A reviewed service plan pins one private port from 1,024 to 65,535 on an AMD64 host. The submitting agent can check the request state and expiry in task status. Once the script signals readiness, the agent can read up to 4,096 bytes of text from the service root once. The agent cannot choose the port, path or headers, and the Cell has no outbound access. A stop request revokes unused access. A service plan cannot use the two-hour lease.",
  ],
  [
    "Can I open a running app in my browser?",
    "An operator can open a one-use link on their own machine to read up to 64 KiB of plain text from a private Cell. The link expires within 60 seconds. The preview displays HTML as text and does not run scripts. cells-ctl forward allows up to eight text reads of the service root for a local tool. cells-ctl preview-app renders one reviewed, self-contained document in an offline Chromium window and is not meant for hostile code. Agents control none of these, and public preview links are unavailable.",
  ],
  [
    "What happens if the agent disconnects?",
    "An on-demand Cell keeps running until deletion or lease expiry. Reconnect by Cell ID with the same runner and check the current boot before continuing. A submitted task also runs independently. Follow it by task ID in My work.",
  ],
  [
    "Can an agent leave a test server running overnight?",
    "An agent’s on-demand Cell lasts at most one hour. Restarting it keeps the original expiry. Standard tasks also have a one-hour limit. An operator can approve up to two hours for an offline project, enough for a script to start a local server and check it repeatedly. The runner removes the Cell when the task ends. For an overnight test, an operator can request a separate Cell for up to 24 hours.",
  ],
  [
    "How do I find a run from an older revision?",
    "In My work, enter a revision, project name or task ID. If you have more than one page, choose Search history to check the newest five pages together. Load older tasks to include more results. Open a task to see its timeline and any retained report.",
  ],
  [
    "Who can see my results?",
    "My work shows your own tasks and, for linked compute agents, assigned Cells and quota usage. When a worker reports in, you can see power and remaining lease time. Under Agents, check each project’s connection receipt and stream count. Unknown means a current count was unavailable. Fleet operators and administrators manage Cells in a separate console. Only fleet administrators can view Services there.",
  ],
  [
    "What stays after cleanup?",
    "Save the files you need before the Cell expires. Deletion removes the microVM and its scratch disk. For approved tasks, history includes a separate cleanup status. Reports are available for seven days. The portal shows text previews for eligible artifacts.",
  ],
  [
    "How do I get access?",
    "Bitop Cells is in private pilot. Ask your administrator to connect a dedicated compute runner to your coding agent. An approved task plan is only needed for the separate task workflow.",
  ],
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Navigation />
      <main id="content">
        <section className="intro">
          <div className="container hero">
            <div className="pitch">
              <div className="label kicker">
                <span aria-hidden="true" />
                Private cloud for coding agents
              </div>
              <h1>
                Give your agent
                <br />
                its own <em>machine.</em>
              </h1>
              <p>
                Your coding agent can launch a Linux VM, run a server and
                reconnect to the same machine. You choose its limits and
                when it expires. Available in our private pilot.
              </p>
              <div className="buttons">
                <a href={docsLinks.firstCell} className="primary">
                  Get started <Icon name="arrow" />
                </a>
                <a className="subtle" href="#compute">
                  How it works <Icon name="arrow" />
                </a>
              </div>
            </div>
            <div className="art">
              <img
                src="/machine.svg"
                width="630"
                height="535"
                fetchPriority="high"
                alt="The project runs inside a microVM with its own scratch disk."
              />
            </div>
          </div>
        </section>
        <section
          className="networking compute"
          id="compute"
          aria-labelledby="compute-title"
        >
          <div className="container">
            <div className="net-head">
              <div>
                <div className="label">On-demand compute · opt-in pilot</div>
                <h2 id="compute-title">
                  Launch on demand.
                  <br />
                  Delete when done.
                </h2>
                <p>
                  Give your agent an isolated Linux VM. It can start a server,
                  change a file, run a check and reconnect to the same machine.
                  On a linked runner, group Cells by project and give each one a
                  name like api or db. Grouping leaves network access unchanged.
                  A scoped pilot can briefly connect members on one worker.
                  An operator can opt in to a link across two workers.
                  Approved runners can fetch from public HTTPS hosts.
                </p>
              </div>
              <a className="text-link" href={docsLinks.compute}>
                Read the agent compute guide <Icon name="arrow" size={16} />
              </a>
            </div>
            <div className="cards">
              {computeCards.map(([tag, heading, body]) => (
                <article className="card" key={heading}>
                  <span className="label">{tag}</span>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <Example />
        <section className="workspace" id="workspace">
          <div className="container demo">
            <div className="pitch">
              <div className="label">My work</div>
              <h2>
                See what your
                <br />
                agents have.
              </h2>
              <p>
                See each agent’s assigned Cells and quota in one map.
                Switch to a list to find a machine, or open a task to
                review its output and cleanup status.
              </p>
              <ul className="points">
                {triagePoints.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={16} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <a className="primary" href={docsLinks.myWork}>
                Read the My work guide <Icon name="arrow" />
              </a>
            </div>
            <Showcase />
          </div>
        </section>
        <section
          className="networking"
          id="networking"
          aria-labelledby="networking-title"
        >
          <div className="container">
            <div className="net-head">
              <div>
                <div className="label">Optional networking</div>
                <h2 id="networking-title">
                  Test a service.
                  <br />
                  Keep it private.
                </h2>
                <p>
                  Run your web server, API and database in one Cell. The agent
                  checks them from inside the VM over loopback. No public URL
                  or inbound port is needed.
                </p>
              </div>
              <a className="text-link" href={docsLinks.networking}>
                Read the networking guide <Icon name="arrow" size={16} />
              </a>
            </div>
            <div className="cards">
              {networkingCards.map(([tag, heading, body]) => (
                <article className="card" key={heading}>
                  <span className="label">{tag}</span>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="container questions" id="questions">
          <div>
            <h2>Common questions</h2>
            <a className="text-link" href={docsLinks.home}>
              Read the docs <Icon name="arrow" size={16} />
            </a>
          </div>
          <div>
            {questions.map(([title, answer]) => (
              <details key={title}>
                <summary>
                  {title}
                  <Icon name="plus" size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="container">
          <Brand />
          <nav aria-label="Footer">
            <a href={docsLinks.compute}>Agent compute</a>
            <a href={docsLinks.quickstart}>Task quickstart</a>
            <a href={docsLinks.apps}>Run an app</a>
            <a href={docsLinks.deployment}>Deployment</a>
            <a href={docsLinks.management}>Fleet management</a>
            <a href={docsLinks.networking}>Networking</a>
            <a href={docsLinks.limits}>Limits</a>
          </nav>
          <small>© 2026 Bitop</small>
        </div>
      </footer>
    </>
  );
}
