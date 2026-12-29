import { describe, expect, test } from "bun:test";
import { blockReason } from "./index.ts";

const omp = (tool: string, args: Record<string, unknown>) =>
  blockReason("write", { path: `xd://mcp__linear_linear_${tool}`, content: JSON.stringify(args) });
const claude = (tool: string, args: Record<string, unknown>) =>
  blockReason(`mcp__plugin_linear_linear__${tool}`, args);

// The SRE-687 rewrites the user approved on 2026-11-02.
const APPROVED = [
  "PR 4663 gives `customclient` its cosmos-dev values and points them at AWS instead of Azure: https://dev.azure.com/secucitizen/SecureCitizen/_git/SecureCitizen/pullrequest/4663\n\n`StsIdentity__ClientSecret` still has no value. Not yet confirmed which database holds customclient's tables.",
  "Decision needed: where should `customclient` send remote verification calls in cosmos-dev?\n\n1. The public host, `https://remote-enroll-api.dev.didxtech.com`\n2. The in-cluster service, `http://remote-enroll-api`\n\nI recommend 2 if the mesh enforces mTLS, otherwise 1. Until one is set, remote verification returns 500.",
  "Deployed to cosmos-dev, and `customclient` runs cleanly on AWS. Remote verification and STS calls will fail until the URL decision above is made and the client secret is set, so this stays In Review.",
];

describe("comments", () => {
  test("approved initiative-level updates pass in both harnesses", () => {
    for (const body of APPROVED) {
      expect(omp("save_comment", { issueId: "SRE-687", body })).toBeUndefined();
      expect(claude("save_comment", { issueId: "SRE-687", body })).toBeUndefined();
    }
  });

  test("an investigation dump is blocked with every rule it breaks", () => {
    const body =
      "How it is wired: `services.AddApplicationInsightsTelemetry()` (`Startup.cs:60`).\n\n```yaml\nApplicationInsights__ConnectionString: \"\"\n```\n\n" +
      "[INFERENCE] the SDK drops telemetry. ".repeat(20);
    const reason = omp("save_comment", { issueId: "SRE-689", body });
    expect(reason).toContain("words (limit 60)");
    expect(reason).toContain("a code block");
    expect(reason).toContain("a file:line reference");
    expect(reason).toContain("an [INFERENCE] marker");
  });

  test("updates stop at 60 words, decisions at 80", () => {
    expect(claude("save_comment", { issueId: "X-1", body: "word ".repeat(60) })).toBeUndefined();
    expect(claude("save_comment", { issueId: "X-1", body: "word ".repeat(61) })).toContain("61 words (limit 60)");
    const decision = (n: number) => `Decision needed: ${"word ".repeat(n - 2)}`;
    expect(claude("save_comment", { issueId: "X-1", body: decision(80) })).toBeUndefined();
    expect(claude("save_comment", { issueId: "X-1", body: decision(81) })).toContain("81 words (limit 80)");
  });

  test("file names block, hosts with ports and framework names do not", () => {
    expect(claude("save_comment", { issueId: "X-1", body: "Set in didx-aws-eks/citizenapi/values/dev.yaml." })).toContain("a file name");
    expect(claude("save_comment", { issueId: "X-1", body: "Fixed in appsettings.json." })).toContain("a file name");
    expect(claude("save_comment", { issueId: "X-1", body: "Points at sts.dev.didxtech.com:443 and rabbitmq.svc:5672 from the Node.js bff." })).toBeUndefined();
  });

  test("editing an existing comment is checked too", () => {
    expect(omp("save_comment", { id: "c1", body: "See `VerificationClient.cs:46`." })).toContain("file:line");
  });

  test("comments on projects, documents and other non-issue parents pass through", () => {
    const body = "See `Startup.cs:60`. ".repeat(40);
    for (const parent of ["projectId", "initiativeId", "documentId", "milestoneId", "statusUpdateId"]) {
      expect(omp("save_comment", { [parent]: "p1", body })).toBeUndefined();
    }
    expect(omp("save_comment", { parentId: "c1", body })).toContain("file:line");
  });
});

describe("issues", () => {
  test("status changes and new issues are not checked", () => {
    expect(omp("save_issue", { id: "SRE-689", state: "Done" })).toBeUndefined();
    expect(omp("save_issue", { team: "Dyson", title: "T", description: "word ".repeat(400) })).toBeUndefined();
  });

  test("a description edit may list files but not line references", () => {
    const description = "### Intent\n\nGive customclient its dev values.\n\n### Files\n\n- `didx-aws-eks/customclient/values/dev.yaml`";
    expect(claude("save_issue", { id: "SRE-687", description })).toBeUndefined();
    expect(claude("save_issue", { id: "SRE-687", description: `${description}:12` })).toContain("file:line");
  });

  test("patch text is checked against the description limit", () => {
    const patch = [{ op: "append", text: "word ".repeat(151) }];
    expect(omp("save_issue", { id: "SRE-687", patch })).toContain("151 words (limit 150)");
  });
});

test("other tools and unparsable device writes pass through", () => {
  expect(blockReason("bash", { command: "echo ```" })).toBeUndefined();
  expect(blockReason("write", { path: "notes.md", content: "word ".repeat(500) })).toBeUndefined();
  expect(blockReason("write", { path: "xd://mcp__linear_linear_save_comment", content: "{not json" })).toBeUndefined();
});
