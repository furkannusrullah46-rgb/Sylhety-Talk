# Sylhety Talk

Anonymous one-to-one text chat starter (Node.js, Express, Socket.IO).

## Run locally
1. Install Node.js.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:10000`.

## Render deployment
- Service type: Web Service
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Choose Free for a prototype only.

## Important limitations
This is a starter/demo, not a production-ready anonymous chat service.
- Waiting queue and reports are stored in memory and disappear on restart.
- Reports are not sent to a moderation dashboard.
- No persistent database, account system, age assurance, CAPTCHA, rate limiting,
  robust moderation, or end-to-end encryption is included.
- Messages pass through the server.
- Add privacy policy, terms, abuse prevention, moderation and security review
  before inviting the public. Do not collect or publish personal information.
