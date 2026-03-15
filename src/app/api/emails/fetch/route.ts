import { NextRequest, NextResponse } from 'next/server'
import { ImapFlow } from 'imapflow'

function getImapConfig(email: string) {
  const domain = email.split('@')[1]?.toLowerCase() ?? ''
  const hosts: Record<string, { host: string; port: number }> = {
    'gmail.com': { host: 'imap.gmail.com', port: 993 },
    'googlemail.com': { host: 'imap.gmail.com', port: 993 },
    'outlook.com': { host: 'outlook.office365.com', port: 993 },
    'hotmail.com': { host: 'outlook.office365.com', port: 993 },
    'live.com': { host: 'outlook.office365.com', port: 993 },
    'msn.com': { host: 'outlook.office365.com', port: 993 },
    'yahoo.com': { host: 'imap.mail.yahoo.com', port: 993 },
    'yahoo.co.uk': { host: 'imap.mail.yahoo.com', port: 993 },
    'icloud.com': { host: 'imap.mail.me.com', port: 993 },
    'me.com': { host: 'imap.mail.me.com', port: 993 },
  }
  return hosts[domain] ?? { host: `imap.${domain}`, port: 993 }
}

export async function POST(req: NextRequest) {
  let client: ImapFlow | null = null
  try {
    const body = await req.json()
    const { email, password } = body as { email?: string; password?: string }

    if (!email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: 'Please enter email and password' },
        { status: 400 }
      )
    }

    const { host, port } = getImapConfig(email.trim())
    client = new ImapFlow({
      host,
      port,
      secure: true,
      auth: {
        user: email.trim(),
        pass: password.trim(),
      },
    })

    await client.connect()
    const lock = await client.getMailboxLock('INBOX')

    try {
      const total = (client.mailbox && typeof client.mailbox === 'object' && 'exists' in client.mailbox)
        ? client.mailbox.exists
        : 0
      if (total === 0) {
        return NextResponse.json({ emails: [] })
      }

      const start = Math.max(1, total - 19)
      const range = `${start}:*`
      const list = await client.fetchAll(range, { envelope: true })

      const messages: { subject: string; from: string; date: string; uid: number }[] = []
      for (const msg of list) {
        const env = msg.envelope ?? {}
        const fromAddr = env.from?.[0]
        const fromStr = fromAddr ? (fromAddr.address ?? fromAddr.name ?? 'Unknown') : 'Unknown'
        messages.push({
          subject: env.subject ?? '(No subject)',
          from: fromStr,
          date: env.date ? new Date(env.date).toLocaleString('en-US') : '',
          uid: msg.uid,
        })
      }

      return NextResponse.json({ emails: messages.reverse() })
    } finally {
      lock.release()
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch emails'
    const isAuth = /AUTHENTICATIONFAILED|Invalid credentials|LOGIN failed/i.test(message)
    return NextResponse.json(
      { error: isAuth ? 'Invalid email or password. Gmail users: use an app-specific password.' : message },
      { status: 400 }
    )
  } finally {
    try {
      if (client) await client.logout()
    } catch {
      // ignore
    }
  }
}
