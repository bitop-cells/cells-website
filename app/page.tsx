import { Navigation } from "@/components/navigation";
import { Example, Showcase } from "@/components/example";
import { Brand, Icon } from "@/components/icons";
import { docsLinks } from "@/lib/site";

const workspacePoints = [
  "See which machines belong to each agent.",
  "Check power, time left on each lease and available quota.",
  "Follow private connections and see how many streams are open.",
];

const computeCards = [
  [
    "Compute",
    "Choose a machine",
    "Start Ubuntu or BusyBox with 1 vCPU, up to 1 GiB of memory and up to 4 GiB of scratch disk. Each Cell gets its own kernel.",
  ],
  [
    "Files and processes",
    "Keep your app running",
    "Start a server, keep a shell open or send selected edits with the local sync helper. Transfer files up to 8 MiB each.",
  ],
  [
    "Lifecycle",
    "Pick up where you left off",
    "Find a machine by Cell ID in a new chat. Stop it to keep its disk, or restart it with a new boot generation. The original lease still applies.",
  ],
] as const;

const networkingCards = [
  [
    "Isolated",
    "Run everything in one Cell",
    "Let the web server, API and database talk over loopback. Your agent can test the whole app inside the machine without opening a public port.",
  ],
  [
    "Public HTTPS",
    "Fetch dependencies",
    "Approved Ubuntu Cells on AMD64 can reach public package hosts over HTTPS. Private addresses and incoming connections stay blocked.",
  ],
  [
    "Private projects",
    "Link services by name",
    "With separate approval, let one Cell connect to a port on another for up to five minutes. Close the connection early with a single agent call.",
  ],
] as const;

const questions = [
  [
    "Can my agent launch its own machine?",
    "Yes. You enable compute by connecting a dedicated runner through a compatible controller and launcher. Only give this identity to an agent you trust to run shell commands. Each runner has a quota of 1 to 8 Cells. Your agent can launch, run commands, transfer files, stop, restart and delete its own machines. Cells are isolated by default.",
  ],
  [
    "How do I limit how many Cells an agent can use?",
    "Set the quota for its dedicated runner in the controller’s account configuration. With a quota of three, a web server and an API in separate Cells leave one slot for a test database. Stopped Cells still count. Save the files you need and delete a Cell to free its slot after cleanup is verified. Editing quotas in the browser is experimental.",
  ],
  [
    "Can I run a Cell as a container?",
    "Today every Cell runs in a Firecracker microVM with its own kernel. We plan to offer containers as an explicit choice because they share the host kernel. The goal is to use the same commands, leases and private networking for both, including connections between a container and a microVM. Two offline test containers exchanged HTTP through the existing project policy. Managed container launches are still in development.",
  ],
  [
    "Can my agent use an interactive terminal?",
    "An Ubuntu Cell supports a persistent Bash shell. Your agent can send a line, read the output and reconnect later. Interactive terminals are still experimental. In an isolated Firecracker microVM, an agent resized a terminal, interrupted a command with Ctrl-C and reconnected without repeating input.",
  ],
  [
    "Can I open my agent’s Cell in a browser?",
    "My work shows your agent’s Cells, their status and the time left on each lease. Ask the agent to show you a file or run a command. We tested temporary browser access in an isolated Ubuntu Cell. The agent could offer read-only files or a terminal for up to two minutes. Only the linked member could accept, and signing out ended access. These controls are still experimental.",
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
    "Yes, with separate approval for project networking. Grouping Cells by itself grants no network access. A project stays on one worker by default. With separate approval, two Cells on different workers can use one directed TCP rule for up to five minutes, with three connections at once. Two live VMs on separate workers verified repeated requests, withdrawal and expiry. The controller can read relayed traffic, so use TLS in the application. Losing either worker’s control link ends the connection. Without approval, run the app and database in one Cell and connect over loopback.",
  ],
  [
    "What can my agent run?",
    "An agent can start a server, run a build or test an API against a database inside an Ubuntu Cell. Bring your dependencies or use an approved HTTPS runner. For a repeatable check, an executor can run approved scripts from a pinned Git revision on BusyBox or Ubuntu.",
  ],
  [
    "Can my agent reuse the same setup?",
    "Save the image, size, architecture and lease in your project instructions. A fresh Cell gets a clean disk. To keep files, reconnect to the original Cell before its lease ends. We also tested named launch templates in a private lab. Standard installations still use explicit launch settings.",
  ],
  [
    "Can my agent start with a compiler installed?",
    "Standard Cells start with Ubuntu or BusyBox. Ask your agent to check which tools are present, bring a small Linux binary or use an approved HTTPS connection to install dependencies. We tested a prebuilt Ubuntu image with Go in an isolated lab. The agent compiled and tested a program offline and ran it again after restart. That image is still experimental.",
  ],
  [
    "Can I open a running app in my browser?",
    "Your agent can test the app inside its Cell. An operator can use cells-ctl preview-app to try a reviewed page in offline Chromium, or cells-ctl forward for up to eight authenticated reads of the service root. Each response is limited to 64 KiB. Access ends within 60 seconds, and a restarted Cell needs a fresh link. We also tested a one-use snapshot in My work. Only the signed-in member linked to the agent could open the image. Snapshots are still in testing.",
  ],
  [
    "What happens if the agent disconnects?",
    "An on-demand Cell keeps running until deletion or lease expiry. Reconnect by Cell ID with the same runner and check the current boot before continuing. Use the same runner in a new chat to pick up files and running services. Stopping a Cell ends its processes but keeps its disk and quota slot.",
  ],
  [
    "Can an agent leave a test server running overnight?",
    "An agent’s on-demand Cell lasts at most one hour. Restarting it keeps the original expiry. Standard tasks also have a one-hour limit. An operator can approve up to two hours for an offline project, enough for a script to start a local server and check it repeatedly. The runner removes the Cell when the task ends. For an overnight test, an operator can request a separate Cell for up to 24 hours.",
  ],
  [
    "Who can see my Cells?",
    "My work shows your own tasks and, for linked compute agents, assigned Cells and quota usage. When a worker reports in, you can see power and remaining lease time. Under Agents, check each project’s connection receipt and stream count. Unknown means a current count was unavailable. Fleet operators and administrators manage Cells in a separate console. Only fleet administrators can view Services there.",
  ],
  [
    "What stays after cleanup?",
    "Download the files you need before the lease ends. After deletion, the runner checks that both the machine and its scratch disk are gone. An uncertain result keeps the slot reserved until cleanup is verified.",
  ],
  [
    "Where does Bitop Cells run?",
    "You host it on machines you control. Start with a private controller, PostgreSQL and a Linux worker with KVM. Connect your agent through a local MCP launcher. A browser portal and an OpenID Connect provider are optional. You can run the first Cell without Kubernetes or an account with Bitop.",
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
                Self-hosted · Firecracker microVMs
              </div>
              <h1>
                Your cloud for
                <br />
                <em>coding agents.</em>
              </h1>
              <p>
                Run Bitop Cells on your own servers. Your agent can start a
                Linux machine, run an app and come back to it in a new chat.
                You choose who gets access and how long each machine lasts.
              </p>
              <div className="buttons">
                <a href={docsLinks.installation} className="primary">
                  Install Cells <Icon name="arrow" />
                </a>
                <a className="subtle" href="#workflow">
                  <Icon name="play" size={14} /> Watch the flow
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
        <Example />
        <section
          className="networking compute"
          id="compute"
          aria-labelledby="compute-title"
        >
          <div className="container">
            <div className="net-head">
              <div>
                <div className="label">On-demand compute</div>
                <h2 id="compute-title">A Linux workspace for every agent.</h2>
                <p>
                  A Cell is a Firecracker microVM with its own files, processes
                  and a lease of up to an hour. Your agent uses MCP tools to
                  work inside it while your code editor stays on your computer.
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
        <section className="workspace" id="workspace">
          <div className="container demo">
            <div className="pitch">
              <div className="label">My work</div>
              <h2>See your agents’ cloud.</h2>
              <p>
                Open your workspace to see assigned Cells and quota for each
                linked agent. Select a Cell to find its ID and ask the agent to
                continue there.
              </p>
              <ul className="points">
                {workspacePoints.map((point) => (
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
                <div className="label">Networking</div>
                <h2 id="networking-title">Choose what each Cell can reach.</h2>
                <p>
                  Choose a network profile at launch. Cells start isolated
                  unless your operator approves other access. A project groups
                  machines by name and leaves their network permissions
                  unchanged.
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
        <section className="setup" id="setup" aria-labelledby="setup-title">
          <div className="container setup-inner">
            <div>
              <div className="label">Self-hosting</div>
              <h2 id="setup-title">Start with one host.</h2>
              <p>
                A Linux server with KVM runs your Cells. The controller keeps
                track of leases in PostgreSQL. Start with the command line
                and add a browser workspace when you need it.
              </p>
            </div>
            <ol>
              {[
                [docsLinks.installation, "Install the controller", "Build from source and prepare PostgreSQL."],
                [docsLinks.hosts, "Register a worker", "Verify its identity and connect over private TLS."],
                [docsLinks.firstCell, "Launch your first Cell", "Ask your agent to create a file, reconnect and clean up."],
              ].map(([href, title, detail], i) => (
                <li key={href}>
                  <a href={href}>
                    <span className="label" aria-hidden="true">0{i + 1}</span>
                    <span><strong>{title}</strong>{detail}</span>
                    <Icon name="arrow" />
                  </a>
                </li>
              ))}
            </ol>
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
            <a href="#questions">FAQ</a>
            <a href={docsLinks.compute}>Agent compute</a>
            <a href={docsLinks.apps}>Run an app</a>
            <a href={docsLinks.deployment}>Deployment</a>
            <a href={docsLinks.management}>Fleet management</a>
            <a href={docsLinks.networking}>Networking</a>
            <a href={docsLinks.limits}>Limits</a>
            <a href={docsLinks.quickstart}>One-shot tasks</a>
          </nav>
          <small>© 2026 Bitop</small>
        </div>
      </footer>
    </>
  );
}
