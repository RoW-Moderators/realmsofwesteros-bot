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
    case 'ROLL':
      const newRollCommentBody = ProcessRoll(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newRollCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'JOUST':
      const newJoustCommentBody = ProcessJoust(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newJoustCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'MELEE':
      const newMeleeCommentBody = ProcessMelee(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newMeleeCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'ARCHERY':
      const newArcheryCommentBody = ProcessArchery(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newArcheryCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'DUEL':
      const newDuelCommentBody = ProcessDuel(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newDuelCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'LAND BATTLE':
      const newLandBattleCommentBody = ProcessLandBattle(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newLandBattleCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
    case 'NAVAL BATTLE':
      const newNavalBattleCommentBody = ProcessNavalBattle(body);
      await reddit.submitComment({
        id: comment.id as `t1_${string}`,
        text: newNavalBattleCommentBody,
        runAs: 'APP',
      });
      return c.json<TriggerResponse>({ status: 'ok' }, 200);
  }
});