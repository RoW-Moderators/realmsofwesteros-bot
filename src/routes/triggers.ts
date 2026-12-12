import { Hono } from 'hono';
import type { OnAppInstallRequest, OnMentionInCommentCreateRequest, TriggerResponse } from '@devvit/web/shared';
import { reddit } from '@devvit/web/server';

export const triggers = new Hono();

// APP INSTALL TRIGGER
triggers.post('/on-app-install', async (c) => {
  const input = await c.req.json<OnAppInstallRequest>();
  console.log('App installed to subreddit: r/' + input.subreddit?.name);

  return c.json<TriggerResponse>(
    {
      status: 'ok',
    },
    200
  );
});

// APP MENTION TRIGGER
triggers.post('/on-mention', async (c) => {
  const input = await c.req.json<OnMentionInCommentCreateRequest>();
  const comment = input.comment;

  // Ensure this is a valid Reddit comment ID.
  if (!comment?.id.startsWith('t1_')) {
    return c.json<TriggerResponse>({
      status: 'ok',
    }, 200);
  }

  // Reply to the player's comment.
  await reddit.submitComment({
    id: comment.id as `t1_${string}`,
    text: 'You have awoken me.',
    runAs: 'APP',
  });

  console.log(
    'Replied to comment: ' + comment.id
  );

  return c.json<TriggerResponse>(
    {
      status: 'ok',
    },
    200
  );
});