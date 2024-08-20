# Canvas API Discord Bot

UTK Canvas email verification bot for Discord.

## Caveats

With the current setup, the bot is limited to 100 emails per day. As well as the Google OAuth app the bot is registered with is likely to be deleted at some point since I graduated. Recommended alternative is [resend](https://resend.com/nodejs).

I'm also worried that that the API tokens are a security risk so the bot is restricted to specific guilds via a JSON array in the env variables where the app is deployed. It would be cool to open the bot to all of UT, but it would probably require a better auth system and a paid tier for the email service.

## Setup

[Bot invite link](https://discord.com/oauth2/authorize?client_id=1213908251171754124&permissions=8&scope=applications.commands+bot)

## Commands

### Admin commands

`/health-check`

Check if the bot is registered correctly

`/register`

Register the bot for the server. Requires 3 fields

- `course id`: The course id for the course. This is the 6 digit number than can be found in the URL of the course.
- `access token`: A token used so the bot can access data from your account. The token must come from an account with instructor or TA privileges to read the netids. To get a token, go to account, settings, then scroll down to "new access token".
- `discord role id`: The role to be given to the student after then authenticate. To get a role ID, you must enable developer mode on the Discord app. Then right click on the role and click copy ID.

`/unregister`

Delete stored data for the bot

`/kick-all`

Remove all members from the server with the registered role

`/find-student [netid]`

Check if a student is in the course

`/ping`

Check if the bot is up and running

### User commands

`/join-server [netid]`

Checks if the student is enrolled in the course, if so it sends them a verification code via email and a modal pops up asking for the code. If the code matches, it will give them the specified role and change their server nickname to their name on Canvas.

`/leaver-server`

Will remove the student's role and nickname.
