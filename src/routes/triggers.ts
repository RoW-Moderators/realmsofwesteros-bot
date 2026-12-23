import { Hono } from 'hono';
import type { OnAppInstallRequest,OnCommentCreateRequest,TriggerResponse } from '@devvit/web/shared';
import { reddit } from '@devvit/web/server';
import { ProcessRoll } from '../commands/roll';
import { ProcessJoust } from '../commands/joust';
import { ProcessMelee } from '../commands/melee';
import { ProcessArchery } from '../commands/archery';
import { ProcessDuel } from '../commands/duel';
import { ProcessLandBattle } from '../commands/land_battle';
import { ProcessNavalBattle } from '../commands/naval_battle';

export const triggers = new Hono();

async function submitLongComment(commentId: `t1_${string}`,text: string): Promise<void> {
  // Set maximum comment length
  const MAX_COMMENT_LENGTH = 9500;

  // Set variables to track remaining comment and store comment chunks
  const chunks: string[] = [];
  let remainingText: string = text;

  // Split the response into chunks.
  while (remainingText.length > MAX_COMMENT_LENGTH) {
    // Find the last section separator before the character limit.
    let splitAt = remainingText.lastIndexOf('\n\n---\n\n', MAX_COMMENT_LENGTH);

    if (splitAt !== -1) {
        // Include the separator in the previous comment.
        splitAt += '\n\n---\n\n'.length;
    }
    else {
        // If no section separator exists, split at the last line break.
        splitAt = remainingText.lastIndexOf('\n', MAX_COMMENT_LENGTH);

        // If no line break exists, split at the character limit.
        if (splitAt <= 0) {
            splitAt = MAX_COMMENT_LENGTH;
        }
    }

    // Update the chunks and remaining text
    chunks.push(remainingText.slice(0, splitAt).trimEnd());
    remainingText = remainingText.slice(splitAt).trimStart();
  }

  // Add the remaining text.
  if (remainingText.length > 0) {
      chunks.push(remainingText);
  }

  // Post each chunk, replying to the previous comment.
  let parentId = commentId;

  for (const chunk of chunks) {
    const postedComment = await reddit.submitComment({
        id: parentId,
        text: chunk,
        runAs: 'APP',
    });

    // Use this comment as the parent of the next reply.
    parentId = postedComment.id as `t1_${string}`;
  }
}

// APP INSTALL TRIGGER
triggers.post('/on-app-install', async (c) => {
  const input = await c.req.json<OnAppInstallRequest>();
  console.log('App installed to subreddit: r/' + input.subreddit?.name);
  return c.json<TriggerResponse>({status: 'ok',},200);
});

// COMMENT CREATE TRIGGER
triggers.post('/on-comment-create', async (c) => {
  const input = await c.req.json<OnCommentCreateRequest>();
  const comment = input.comment;

  // Ensure the comment exists and has an ID.
  if (!comment?.id) {
    return c.json<TriggerResponse>({ status: 'ok' }, 200);
  }

  // Normalise the comment into lines, handling different Reddit formatting.
  const lines = comment.body
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  // Check whether the comment contains a ping to the bot.
  const botMentionRegex = /(^|[^A-Za-z0-9_])\/?u\/realmsofwesteros-bot\b/i;
  const containsBotMention = botMentionRegex.test(comment.body);

  // Ignore comments that do not mention the bot.
  if (!containsBotMention) {
    return c.json<TriggerResponse>({ status: 'ok' }, 200);
  }

  // Extract and normalise the command.
  const command = lines[0]?.trim().toUpperCase() ?? 'NA';

  // Check that a body exists.
  const hasCommand = command.length > 0;

  // Check the final line for the bot mention.
  const hasBotMention = /^\/?u\/realmsofwesteros-bot$/i.test(lines.at(-1) ?? '');

  // Extract the body (everything between the command and mention).
  const body = lines.slice(1,-1).join('\n').trim();

  // Check that a body exists.
  const hasBody = body.length > 0;

  // Reject improperly formatted comments.
  if (!hasCommand || !hasBotMention || !hasBody
  ) {
    await reddit.submitComment({
      id: comment.id as `t1_${string}`,
      text:
        'Your comment is formatted incorrectly. Please see the formatting guide [here]().\n\n' +
        '---\n\n' +
        '*I am a bot for r/RealmsOfWesteros, beep boop.*',
      runAs: 'APP',
    });
    return c.json<TriggerResponse>({ status: 'ok' }, 200);
  }

  // Check whether the command is recognised.
  const acceptedCommands = ['ROLL','JOUST','MELEE','ARCHERY','DUEL','LAND BATTLE','NAVAL BATTLE',];

  if (!acceptedCommands.includes(command)) {
    await reddit.submitComment({
      id: comment.id as `t1_${string}`,
      text:
        `Unknown command: ${command}. Please see the list of accepted commands [here]().\n\n` +
        '---\n\n' +
        '*I am a bot for r/RealmsOfWesteros, beep boop.*',
      runAs: 'APP',
    });
    return c.json<TriggerResponse>({ status: 'ok' }, 200);
  }

  switch (command) {
    case 'ROLL': {
      const newRollCommentBody = ProcessRoll(body);
      await submitLongComment(
        comment.id as `t1_${string}`,
        newRollCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'JOUST': {
      const newJoustCommentBody = ProcessJoust(body);
      await submitLongComment(
        comment.id as `t1_${string}`,
        newJoustCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'MELEE': {
      const newMeleeCommentBody = ProcessMelee(body);
      await submitLongComment(
        comment.id as `t1_${string}`,
        newMeleeCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'ARCHERY': {
      const newArcheryCommentBody = ProcessArchery(body);
      await submitLongComment(
        comment.id as `t1_${string}`,
        newArcheryCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'DUEL': {
      const newDuelCommentBody = ProcessDuel(body);
      await submitLongComment(
        comment.id as `t1_${string}`,
        newDuelCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'LAND BATTLE': {
      const newLandBattleCommentBody = ProcessLandBattle();
      await submitLongComment(
        comment.id as `t1_${string}`,
        newLandBattleCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
    case 'NAVAL BATTLE': {
      const newNavalBattleCommentBody = ProcessNavalBattle();
      await submitLongComment(
        comment.id as `t1_${string}`,
        newNavalBattleCommentBody
      );
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    }
  }
});