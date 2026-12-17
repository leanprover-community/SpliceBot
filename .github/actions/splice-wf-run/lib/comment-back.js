function buildCommentBody({
  contextError,
  triggerMode,
  triggerKeyword,
  triggerArgs,
  triggerResolveError,
  labelCommand,
  labelName,
  labelApplyFailed,
  labelApplyError,
  commandCommentConfigured,
  commentPostFailed,
  commentPostError,
  filePath,
  applyFailed,
  noChanges,
  otherPaths,
  automatedPrNumber,
  baseRef,
  sourceBranch,
  runUrl,
  tokenSource,
  branchTokenSource,
  authzOutcome,
  authzDecision,
  authzReason,
  authzDetails,
  authzTokenSource,
  labelAuthzOutcome,
  labelAuthzDecision,
  labelAuthzReason,
  labelAuthzDetails,
  labelAuthzTokenSource,
  forkOwner,
  forkOwnerType,
  failedStepNames,
  outcomeLines,
}) {
  let title = 'Splice bot status';
  let adviceLines = [];
  let bodyIntro = '';

  if (contextError) {
    title = 'Cannot split this file';
    bodyIntro = contextError;
    adviceLines = ['See the run logs below for details.'];
  } else if (!filePath) {
    title = 'Could not determine target file';
    bodyIntro = 'I could not determine which file this review comment is on.';
    adviceLines = [
      'splice-bot only acts on review comments attached to a file in the pull request diff.',
      'Check the run logs link below and re-run after posting a fresh review comment on a file line.',
    ];
  } else if (triggerMode === 'invalid') {
    title = 'Invalid label command configuration';
    bodyIntro = triggerResolveError || 'I could not parse the configured `label_commands` input.';
    adviceLines = [
      'Fix the `label_commands` workflow input so it is valid JSON and each entry includes `command` (or `keyword`) plus `label` and/or `comment`.',
    ];
  } else if (triggerMode === 'unknown') {
    title = 'Unknown splice-bot command';
    bodyIntro = triggerResolveError || `No configured splice-bot command matched \`${triggerKeyword}\`.`;
    adviceLines = [
      'Either remove the keyword to run the default split-PR flow, or add a matching entry to `label_commands`.',
    ];
  } else if (triggerMode === 'invalid_args') {
    title = 'Invalid splice-bot command arguments';
    bodyIntro = triggerResolveError || `The arguments after \`${triggerKeyword}\` did not match the command's \`allowed_args\`.`;
    adviceLines = [
      'Re-run the command with one of its allowed arguments, or update `allowed_args` for this command in `label_commands`.',
    ];
  } else if (authzOutcome === 'failure' || authzDecision === 'deny') {
    title = 'Not authorized to trigger splice-bot';
    bodyIntro = authzReason
      ? authzReason
      : 'This review comment is not authorized by the configured splice-bot trigger policy.';
    adviceLines = [
      'If this should be allowed, update workflow inputs (`allow_pr_author`, `min_repo_permission`, `allowed_users`, `allowed_teams`) or adjust repository/team permissions.',
      'You can also re-run using an authorized commenter account.',
    ];
  } else if (triggerMode === 'label' && (labelAuthzOutcome === 'failure' || labelAuthzDecision === 'deny')) {
    title = 'Not authorized to run label command';
    bodyIntro = labelAuthzReason
      ? labelAuthzReason
      : `This review comment does not meet the permission requirement for label command \`${labelCommand}\`.`;
    adviceLines = [
      'Raise the triggering user permission level or lower the command-specific `min_repo_permission` in `label_commands` if that is intended.',
    ];
  } else if (triggerMode === 'label' && labelAuthzDecision === 'error') {
    title = 'Label command authorization failed';
    bodyIntro = labelAuthzReason || 'I could not complete the authorization check for this label command.';
    adviceLines = [
      'Verify the auth-check token has read access for collaborator permission lookups.',
    ];
  } else if (authzDecision === 'error') {
    title = 'Authorization check failed';
    bodyIntro = authzReason
      ? authzReason
      : 'I could not complete the authorization checks for this review comment.';
    adviceLines = [
      'Verify the auth-check token has required access for collaborator/team lookups (`authz_token` preferred).',
      'Check run logs and retry once token permissions are fixed.',
    ];
  } else if (applyFailed) {
    title = 'Could not apply patch cleanly';
    bodyIntro = `I couldn't cleanly apply the changes for **${filePath}** onto the latest base branch (**${baseRef}**).`;
    adviceLines = [
      `Rebase the source branch (**${sourceBranch}**) onto **${baseRef}**, or merge **${baseRef}** into **${sourceBranch}**.`,
      'Resolve conflicts in that file, push, then trigger the bot again with a new review comment.',
    ];
  } else if (noChanges) {
    title = 'No file changes found';
    bodyIntro = `I found no diff for **${filePath}** between the PR head and merge base, so there was nothing to split into a new PR.`;
    adviceLines = [
      'Confirm the review comment is on a file that actually changed in the current PR head commit range.',
      'Push the intended file changes first, then trigger the bot again with a new review comment.',
    ];
  } else if (otherPaths) {
    title = 'Cannot split this file';
    bodyIntro = `Coulddn't split **${filePath}**: applying its change would also change other paths, for example because the PR turns the file into a directory of the same name, or a directory into the file. No split PR was opened.`;
    adviceLines = ['Split this change by hand. The "Stage file changes" logs list the paths it would change.'];
  } else if (triggerMode === 'label' && automatedPrNumber && labelApplyFailed && commentPostFailed) {
    title = 'Failed to apply label and post comment';
    bodyIntro = `Split off the changes to **${filePath}** in #${automatedPrNumber}, but splice-bot command \`${labelCommand}\` could not apply label **${labelName}**${labelApplyError ? ` (${labelApplyError})` : ''} or post the configured comment${commentPostError ? ` (${commentPostError})` : ''}.`;
    adviceLines = [
      'Verify the workflow token has `issues: write` (or an equivalent scope) on the base repository and that the label name is valid.',
      `Once fixed, apply label **${labelName}** and post the comment on #${automatedPrNumber} manually, or re-trigger the command.`,
    ];
  } else if (triggerMode === 'label' && automatedPrNumber && labelApplyFailed) {
    title = 'Failed to apply label';
    bodyIntro = `Split off the changes to **${filePath}** in #${automatedPrNumber}, but I couldn't apply label **${labelName}** via splice-bot command \`${labelCommand}\`${labelApplyError ? `: ${labelApplyError}` : '.'}`;
    adviceLines = [
      'Verify the workflow token has `issues: write` (or an equivalent scope) on the base repository and that the label name is valid.',
      `Once fixed, apply label **${labelName}** to #${automatedPrNumber} manually or re-trigger the command.`,
    ];
  } else if (triggerMode === 'label' && automatedPrNumber && commentPostFailed) {
    title = 'Failed to post comment on split PR';
    bodyIntro = `Split off the changes to **${filePath}** in #${automatedPrNumber}${labelName ? ` and applied label **${labelName}**` : ''}, but I couldn't post the comment configured for splice-bot command \`${labelCommand}\`${commentPostError ? `: ${commentPostError}` : '.'}`;
    adviceLines = [
      'Verify the workflow token can comment on issues/PRs in the base repository (`issues: write` or `pull-requests: write`).',
      `Once fixed, post the comment on #${automatedPrNumber} manually or re-trigger the command.`,
    ];
  } else if (triggerMode === 'label' && automatedPrNumber) {
    const commandActions = [];
    if (labelName) commandActions.push(`applied label **${labelName}**`);
    if (commandCommentConfigured) commandActions.push('posted a comment');
    title = labelName && commandCommentConfigured
      ? 'Split PR created, labeled, and commented'
      : commandCommentConfigured
        ? 'Split PR created and commented'
        : 'Split PR created and labeled';
    bodyIntro = `Split off the changes to **${filePath}** in #${automatedPrNumber} and ${commandActions.join(' and ')} via splice-bot command \`${labelCommand}\`.`;
    adviceLines = [`Review and merge #${automatedPrNumber} if it looks correct.`];
  } else if (automatedPrNumber) {
    title = 'Split PR created';
    bodyIntro = `Split off the changes to **${filePath}** in #${automatedPrNumber}.`;
    adviceLines = [`Review and merge #${automatedPrNumber} if it looks correct.`];
  } else {
    title = 'Failed to create split PR';
    bodyIntro = filePath
      ? `I couldn't create a split PR for **${filePath}**.`
      : "I couldn't create a split PR.";
    adviceLines = [];
    if (failedStepNames.includes('Consume bridge artifact')) {
      adviceLines.push('Ensure the source workflow uploaded `workflow-data` and this workflow is consuming the correct `source_workflow`.');
    }
    if (failedStepNames.includes('Check out BASE') || failedStepNames.includes('Check out HEAD')) {
      adviceLines.push('Verify the token used by checkout can read both base/head repos and that the referenced refs/SHAs still exist.');
    }
    if (failedStepNames.includes('Stage file changes')) {
      adviceLines.push('Inspect the "Stage file changes" logs for git fetch/apply errors and retry after rebasing if needed.');
    }
    if (failedStepNames.includes('Run post-splice hook')) {
      adviceLines.push('The post-splice hook (the `post_splice_run` workflow input) failed, or was not run because the spliced file is a symlink or a submodule, so no split PR was opened. Inspect the "Run post-splice hook" logs, then fix the script or split the file by hand.');
    }
    if (failedStepNames.includes('Validate create-pull-request inputs')) {
      adviceLines.push('Fix invalid `create-pull-request` inputs reported in the validation step logs (for example `push_to_fork`, `maintainer_can_modify`, the `pr_title` template, fork owner lookup, author/committer format, or generated branch name).');
    }
    if (failedStepNames.includes('Create Pull Request')) {
      adviceLines.push('Check the "Create Pull Request" logs for input validation errors (for example invalid `maintainer-can-modify` values) and other action-level failures.');
      adviceLines.push('Verify fork settings and branch inputs (`push_to_fork`, branch naming, and whether the target branch already exists) are valid for this repository.');
      adviceLines.push('Also verify token permissions include `contents: write` and `pull-requests: write`; in fork mode, ensure branch token can push to the fork.');
    }
    if (adviceLines.length === 0) {
      adviceLines.push('Open the run logs and retry after fixing the reported step failure.');
    }
  }

  const failedStepsLine =
    failedStepNames.length > 0 ? `\n\nFailed step(s): ${failedStepNames.join(', ')}.` : '';
  const adviceBlock = adviceLines.map((line) => `- ${line}`).join('\n');
  const tokenDiagnostics = [
    `- token source: \`${tokenSource || 'unknown'}\``,
    `- branch token source: \`${branchTokenSource || 'unknown'}\``,
    `- authz token source: \`${authzTokenSource || 'unknown'}\``,
  ];

  if (forkOwner || forkOwnerType) {
    tokenDiagnostics.push(`- push_to_fork owner: \`${forkOwner || 'unknown'}\` (type: \`${forkOwnerType || 'unknown'}\`)`);
  }

  if (authzDetails) {
    const detailLines = authzDetails
      .split('\n')
      .filter(Boolean)
      .map((line) => `- ${line}`);
    if (detailLines.length > 0) {
      tokenDiagnostics.push(...detailLines);
    }
  }

  if (labelAuthzDetails) {
    const labelDetailLines = labelAuthzDetails
      .split('\n')
      .filter(Boolean)
      .map((line) => `- label command auth: ${line}`);
    if (labelDetailLines.length > 0) {
      tokenDiagnostics.push(...labelDetailLines);
    }
  }

  if (triggerKeyword) {
    tokenDiagnostics.push(`- trigger keyword: \`${triggerKeyword}\``);
  }

  if (triggerArgs) {
    tokenDiagnostics.push(`- trigger args: \`${triggerArgs}\``);
  }

  if (labelAuthzTokenSource && labelAuthzTokenSource !== 'unknown') {
    tokenDiagnostics.push(`- label authz token source: \`${labelAuthzTokenSource}\``);
  }

  const tokenDiagnosticsBlock = `<details>\n<summary>Token diagnostics</summary>\n\n${tokenDiagnostics.join('\n')}\n</details>`;
  const stepOutcomesDetails = `<details>\n<summary>Step outcomes</summary>\n\n${outcomeLines}\n</details>`;
  const successBody = `**${title}**\n\n${bodyIntro}`;
  const failureBody = `**${title}**\n\n${bodyIntro}${failedStepsLine}\n\nAdvice:\n${adviceBlock}\n\nRun logs: ${runUrl}\n\n${stepOutcomesDetails}\n\n${tokenDiagnosticsBlock}`;

  const wasSuccessful = Boolean(automatedPrNumber) && !labelApplyFailed && !commentPostFailed;
  return wasSuccessful ? successBody : failureBody;
}

function buildCallbackCommentPayload(input) {
  const {
    originalPrNumber,
    reviewCommentId,
    repoFull,
    contextError,
    triggerMode,
    triggerKeyword,
    triggerArgs,
    triggerResolveError,
    labelCommand,
    labelName,
    labelApplyFailed,
    labelApplyError,
    commandCommentConfigured,
    commentPostFailed,
    commentPostError,
    filePath,
    applyFailed,
    noChanges,
    otherPaths,
    automatedPrNumber,
    baseRef,
    headRef,
    headLabel,
    runUrl,
    tokenSource,
    branchTokenSource,
    authzOutcome,
    authzDecision,
    authzReason,
    authzDetails,
    authzTokenSource,
    labelAuthzOutcome,
    labelAuthzDecision,
    labelAuthzReason,
    labelAuthzDetails,
    labelAuthzTokenSource,
    forkOwner,
    forkOwnerType,
    outcomes,
  } = input;

  if (!Number.isFinite(originalPrNumber) || originalPrNumber <= 0) {
    return { skipReason: 'Missing or invalid original PR number; cannot post a callback comment.' };
  }

  const [owner, repo] = String(repoFull || '').split('/');
  if (!owner || !repo) {
    return { skipReason: `Missing repository context (${repoFull}); cannot post a callback comment.` };
  }

  const failedStepNames = outcomes
    .filter(([, outcome]) => outcome === 'failure' || outcome === 'cancelled')
    .map(([name]) => name);
  const outcomeLines = outcomes
    .filter(([, outcome]) => outcome)
    .map(([name, outcome]) => `- ${name}: \`${outcome}\``)
    .join('\n');
  const sourceBranch = headLabel || headRef;

  return {
    owner,
    repo,
    originalPrNumber,
    reviewCommentId,
    body: buildCommentBody({
      contextError,
      triggerMode,
      triggerKeyword,
      triggerArgs,
      triggerResolveError,
      labelCommand,
      labelName,
      labelApplyFailed,
      labelApplyError,
      commandCommentConfigured,
      commentPostFailed,
      commentPostError,
      filePath,
      applyFailed,
      noChanges,
      otherPaths,
      automatedPrNumber,
      baseRef,
      sourceBranch,
      runUrl,
      tokenSource,
      branchTokenSource,
      authzOutcome,
      authzDecision,
      authzReason,
      authzDetails,
      authzTokenSource,
      labelAuthzOutcome,
      labelAuthzDecision,
      labelAuthzReason,
      labelAuthzDetails,
      labelAuthzTokenSource,
      forkOwner,
      forkOwnerType,
      failedStepNames,
      outcomeLines,
    }),
  };
}

module.exports = {
  buildCallbackCommentPayload,
};
