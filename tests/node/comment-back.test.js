const test = require('node:test');
const assert = require('node:assert/strict');

const { buildCallbackCommentPayload } = require('../../.github/actions/splice-wf-run/lib/comment-back');

test('buildCallbackCommentPayload returns a success body for created split PRs', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '99',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: 'Authorized reviewer via allowed-users.',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [['Create Pull Request', 'success']],
  });

  assert.equal(payload.owner, 'leanprover-community');
  assert.equal(payload.repo, 'SpliceBot');
  assert.match(payload.body, /\*\*Split PR created\*\*/);
  assert.match(payload.body, /Split off the changes to \*\*src\/Foo\.lean\*\* in #99\./);
});

test('buildCallbackCommentPayload reports missing file path clearly', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    filePath: '',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: '',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'not-applicable',
    authzOutcome: '',
    authzDecision: '',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'github.token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [['Consume bridge artifact', 'failure']],
  });

  assert.match(payload.body, /\*\*Could not determine target file\*\*/);
  assert.match(payload.body, /Run logs: https:\/\/example\.test\/run/);
});

test('buildCallbackCommentPayload reports split PR creation and label application for label commands', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    triggerMode: 'label',
    labelCommand: 'ready',
    labelName: 'ready-to-merge',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '99',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    labelAuthzOutcome: 'success',
    labelAuthzDecision: 'allow',
    labelAuthzReason: '',
    labelAuthzDetails: '',
    labelAuthzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [['Create Pull Request', 'success']],
  });

  assert.match(payload.body, /\*\*Split PR created and labeled\*\*/);
  assert.match(payload.body, /#99/);
  assert.match(payload.body, /ready-to-merge/);
});

test('buildCallbackCommentPayload reports a label application failure after PR creation', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    triggerMode: 'label',
    labelCommand: 'ready',
    labelName: 'ready-to-merge',
    labelApplyFailed: true,
    labelApplyError: 'Resource not accessible by integration',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '99',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    labelAuthzOutcome: 'success',
    labelAuthzDecision: 'allow',
    labelAuthzReason: '',
    labelAuthzDetails: '',
    labelAuthzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [
      ['Create Pull Request', 'success'],
      ['Apply label to split PR', 'failure'],
    ],
  });

  assert.match(payload.body, /\*\*Failed to apply label\*\*/);
  assert.match(payload.body, /in #99, but I couldn't apply label \*\*ready-to-merge\*\*/);
  assert.match(payload.body, /Resource not accessible by integration/);
  assert.match(payload.body, /`issues: write`/);
  assert.match(payload.body, /Run logs: https:\/\/example\.test\/run/);
});

function makeLabelCommandPayloadInput(overrides = {}) {
  return {
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    triggerMode: 'label',
    labelCommand: 'maintainer-merge',
    labelName: '',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '99',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    labelAuthzOutcome: 'success',
    labelAuthzDecision: 'allow',
    labelAuthzReason: '',
    labelAuthzDetails: '',
    labelAuthzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [['Create Pull Request', 'success']],
    ...overrides,
  };
}

test('buildCallbackCommentPayload reports invalid command arguments with diagnostics', () => {
  const payload = buildCallbackCommentPayload(
    makeLabelCommandPayloadInput({
      triggerMode: 'invalid_args',
      triggerKeyword: 'maintainer',
      triggerArgs: 'rebase',
      triggerResolveError:
        "Argument 'rebase' is not allowed for command 'maintainer'. Allowed: 'merge', 'merge?'.",
      labelCommand: '',
      automatedPrNumber: '',
      outcomes: [['Resolve configured trigger command', 'failure']],
    }),
  );

  assert.match(payload.body, /\*\*Invalid splice-bot command arguments\*\*/);
  assert.match(payload.body, /Argument 'rebase' is not allowed for command 'maintainer'/);
  assert.match(payload.body, /Re-run the command with one of its allowed arguments/);
  assert.match(payload.body, /- trigger keyword: `maintainer`/);
  assert.match(payload.body, /- trigger args: `rebase`/);
});

test('buildCallbackCommentPayload reports comment-only command success', () => {
  const payload = buildCallbackCommentPayload(
    makeLabelCommandPayloadInput({ commandCommentConfigured: true }),
  );

  assert.match(payload.body, /\*\*Split PR created and commented\*\*/);
  assert.match(payload.body, /in #99 and posted a comment via splice-bot command `maintainer-merge`/);
});

test('buildCallbackCommentPayload reports label-and-comment command success', () => {
  const payload = buildCallbackCommentPayload(
    makeLabelCommandPayloadInput({ labelName: 'maintainer-merge', commandCommentConfigured: true }),
  );

  assert.match(payload.body, /\*\*Split PR created, labeled, and commented\*\*/);
  assert.match(
    payload.body,
    /applied label \*\*maintainer-merge\*\* and posted a comment via splice-bot command `maintainer-merge`/,
  );
});

test('buildCallbackCommentPayload reports a comment posting failure after PR creation', () => {
  const payload = buildCallbackCommentPayload(
    makeLabelCommandPayloadInput({
      commandCommentConfigured: true,
      commentPostFailed: true,
      commentPostError: 'Resource not accessible by integration',
      outcomes: [
        ['Create Pull Request', 'success'],
        ['Post comment on split PR', 'failure'],
      ],
    }),
  );

  assert.match(payload.body, /\*\*Failed to post comment on split PR\*\*/);
  assert.match(payload.body, /Resource not accessible by integration/);
  assert.match(payload.body, /Run logs: https:\/\/example\.test\/run/);
});

test('buildCallbackCommentPayload reports combined label and comment failures', () => {
  const payload = buildCallbackCommentPayload(
    makeLabelCommandPayloadInput({
      labelName: 'maintainer-merge',
      labelApplyFailed: true,
      labelApplyError: 'label boom',
      commandCommentConfigured: true,
      commentPostFailed: true,
      commentPostError: 'comment boom',
    }),
  );

  assert.match(payload.body, /\*\*Failed to apply label and post comment\*\*/);
  assert.match(payload.body, /label boom/);
  assert.match(payload.body, /comment boom/);
});

test('buildCallbackCommentPayload reports a trigger-context error verbatim', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    contextError: 'PR #42 has changed since the commit this comment is attached to (`3333333`; the PR is now at `4444444`).',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: '',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'not-applicable',
    authzOutcome: '',
    authzDecision: '',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'github.token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [['Read trigger comment and PR', 'failure']],
  });

  assert.match(payload.body, /\*\*Cannot split this file\*\*/);
  assert.match(payload.body, /PR #42 has changed since the commit this comment is attached to/);
  assert.match(payload.body, /Failed step\(s\): Read trigger comment and PR\./);
});

test('buildCallbackCommentPayload points at the post-splice hook when it failed', () => {
  const payload = buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    automatedPrNumber: '',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [
      ['Stage file changes', 'success'],
      ['Run post-splice hook', 'failure'],
      ['Validate create-pull-request inputs', 'skipped'],
      ['Create Pull Request', 'skipped'],
    ],
  });

  assert.match(payload.body, /\*\*Failed to create split PR\*\*/);
  assert.match(payload.body, /Failed step\(s\): Run post-splice hook\./);
  assert.match(payload.body, /`post_splice_run` workflow input\) failed, or was not run because the spliced file is a symlink or a submodule, so no split PR was opened/);
  assert.doesNotMatch(payload.body, /Open the run logs and retry after fixing the reported step failure\./);
});

function stageFailurePayload(otherPaths) {
  return buildCallbackCommentPayload({
    originalPrNumber: 42,
    reviewCommentId: 7,
    repoFull: 'leanprover-community/SpliceBot',
    filePath: 'src/Foo.lean',
    applyFailed: false,
    noChanges: false,
    otherPaths,
    automatedPrNumber: '',
    baseRef: 'master',
    headRef: 'feature',
    headLabel: 'author:feature',
    runUrl: 'https://example.test/run',
    tokenSource: 'inputs.token',
    branchTokenSource: 'inputs.branch_token',
    authzOutcome: 'success',
    authzDecision: 'allow',
    authzReason: '',
    authzDetails: '',
    authzTokenSource: 'inputs.authz_token',
    forkOwner: '',
    forkOwnerType: '',
    outcomes: [
      ['Stage file changes', 'failure'],
      ['Run post-splice hook', 'skipped'],
      ['Validate create-pull-request inputs', 'skipped'],
      ['Create Pull Request', 'skipped'],
    ],
  });
}

test('buildCallbackCommentPayload says why a split that would change other paths was refused', () => {
  const payload = stageFailurePayload(true);

  assert.match(payload.body, /^\*\*Cannot split this file\*\*/);
  assert.match(payload.body, /Couldn't split \*\*src\/Foo\.lean\*\*: applying its change would also change other paths, for example because the PR turns the file into a directory of the same name, or a directory into the file\. No split PR was opened\./);
  assert.match(payload.body, /Failed step\(s\): Stage file changes\./);
  assert.match(payload.body, /- Split this change by hand\. The "Stage file changes" logs list the paths it would change\./);
  assert.doesNotMatch(payload.body, /retry after rebasing/);
  assert.doesNotMatch(payload.body, /Open the run logs and retry after fixing the reported step failure\./);
});

test('buildCallbackCommentPayload keeps the git advice for other stage failures', () => {
  const payload = stageFailurePayload(false);

  assert.match(payload.body, /\*\*Failed to create split PR\*\*/);
  assert.match(payload.body, /Failed step\(s\): Stage file changes\./);
  assert.match(payload.body, /Inspect the "Stage file changes" logs for git fetch\/apply errors and retry after rebasing if needed\./);
  assert.doesNotMatch(payload.body, /other paths/);
});
