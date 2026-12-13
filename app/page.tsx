import { Navigation } from "@/components/navigation";
import { Example, Showcase } from "@/components/example";
import { Brand, Icon } from "@/components/icons";
import { docs, login } from "@/lib/site";

const questions = [
  [
    "What can my agent run?",
    "The private pilot supports short shell scripts from a pinned Git revision. Projects run offline on BusyBox or Ubuntu. Include dependencies in the approved project or use tools already in the image. Each script has a 10-second limit.",
  ],
  [
    "What happens if the agent disconnects?",
    "Once the controller accepts a task, a configured runner can pick it up independently. You can follow the task ID in My work. If a result is uncertain, check its history before submitting more work.",
  ],
  [
    "Who can see my results?",
    "My work requires an approved account. Your portal session shows tasks assigned to your own workspace. Platform administrators manage the fleet through a separate private console.",
  ],
  [
    "What stays after cleanup?",
    "The runner deletes the microVM and its scratch disk. Task history includes a separate cleanup status. Reports are available for seven days. The portal shows text previews for eligible artifacts.",
  ],
  [
    "How do I get access?",
    "Bitop Cells is in private pilot. Your platform administrator provisions your account and approves the runner and project your agent can use.",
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
                MicroVMs for coding agents
              </div>
              <h1>
                Give every task
                <br />
                its own <em>machine.</em>
              </h1>
              <p>
                Let your agent run code in a fresh Linux microVM. Follow the
                task, read the results and see when the machine is gone.
              </p>
              <div className="buttons">
                <a href={docs + "/docs/quickstart"} className="primary">
                  Get started <Icon name="arrow" />
                </a>
                <a className="subtle" href="#workflow">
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
        <Example />
        <section className="workspace" id="workspace">
          <div className="container demo">
            <div className="pitch">
              <div className="label">My work</div>
              <h2>
                Close the chat.
                <br />
                Keep the results.
              </h2>
              <p>
                See what your agents are running in one place. Open a task for
                its timeline, script output and cleanup status.
              </p>
              <a className="primary" href={login}>
                Open My work <Icon name="arrow" />
              </a>
            </div>
            <Showcase />
          </div>
        </section>
        <section className="container questions" id="questions">
          <div>
            <h2>Common questions</h2>
            <a className="text-link" href={docs + "/docs"}>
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
            <a href={docs + "/docs/agents/mcp"}>Agent setup</a>
            <a href={docs + "/docs/reference/limits"}>Limits</a>
            <a href={login}>
              Sign in <Icon name="external" size={14} />
            </a>
          </nav>
          <small>© 2026 Bitop</small>
        </div>
      </footer>
    </>
  );
}
