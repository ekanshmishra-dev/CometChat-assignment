import { useEffect, useState } from 'react'
import {
  CometChatMessageComposer,
  CometChatMessageHeader,
  CometChatMessageList,
} from '@cometchat/chat-uikit-react'
import { CometChat } from '@cometchat/chat-sdk-javascript'
import {
  DEMO_USERS,
  formatCometChatError,
  getConfigIssues,
  getMissingConfig,
  initializeCometChat,
  loginAs,
  logout,
} from './cometchat'
import './App.css'

const STORAGE_KEY = 'cometchat-demo-user'

function SetupPanel() {
  const missing = getMissingConfig()
  const issues = getConfigIssues()

  return (
    <main className="setup-shell">
      <section className="setup-card">
        <p className="eyebrow">CometChat one-to-one demo</p>
        <h1>Finish the CometChat connection</h1>
        <p>
          The React integration is ready. Add the missing development
          credentials to a local <code>.env</code> file, then restart Vite.
        </p>

        <div className="setup-list">
          {missing.length > 0 && (
            <div>
              <span>Missing values</span>
              <strong>{missing.join(', ')}</strong>
            </div>
          )}
          {issues.map((issue) => (
            <div key={issue}>
              <span>Configuration issue</span>
              <strong>{issue}</strong>
            </div>
          ))}
          <div>
            <span>Demo users required in CometChat</span>
            <strong>user1 and user2</strong>
          </div>
        </div>

        <pre>{`VITE_COMETCHAT_APP_ID=YOUR_APP_ID
VITE_COMETCHAT_REGION=in
VITE_COMETCHAT_AUTH_KEY=YOUR_AUTH_KEY`}</pre>

        <p className="note">
          Use the Auth Key only for this development demo. Production apps
          should mint authentication tokens on a backend.
        </p>
      </section>
    </main>
  )
}

function LoadingScreen({ message }) {
  return (
    <main className="status-screen">
      <div className="spinner" />
      <p>{message}</p>
    </main>
  )
}

function ChatDemo() {
  const [activeUid, setActiveUid] = useState(
    () => localStorage.getItem(STORAGE_KEY) || DEMO_USERS[0].uid,
  )
  const [targetUser, setTargetUser] = useState(null)
  const [status, setStatus] = useState('Connecting to CometChat...')
  const [error, setError] = useState('')

  const otherUid = activeUid === 'user1' ? 'user2' : 'user1'

  useEffect(() => {
    let cancelled = false

    async function connect() {
      try {
        setError('')
        setTargetUser(null)
        setStatus(`Signing in as ${activeUid}...`)
        await initializeCometChat()
        await loginAs(activeUid)
        setStatus(`Opening chat with ${otherUid}...`)
        const user = await CometChat.getUser(otherUid)

        if (!cancelled) {
          setTargetUser(user)
        }
      } catch (connectionError) {
        if (!cancelled) {
          setError(formatCometChatError(connectionError))
        }
      }
    }

    connect()

    return () => {
      cancelled = true
    }
  }, [activeUid, otherUid])

  async function switchUser(uid) {
    if (uid === activeUid) return

    setStatus(`Switching to ${uid}...`)
    setTargetUser(null)
    setError('')

    try {
      await logout()
      localStorage.setItem(STORAGE_KEY, uid)
      setActiveUid(uid)
    } catch (logoutError) {
      setError(formatCometChatError(logoutError))
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">CometChat Skills</p>
          <h1>Direct chat demo</h1>
          <p className="sidebar-copy">
            A clean one-to-one test bench for two development users.
          </p>
        </div>

        <section>
          <p className="section-label">Signed in as</p>
          <div className="user-switcher">
            {DEMO_USERS.map((user) => (
              <button
                className={user.uid === activeUid ? 'user-chip active' : 'user-chip'}
                key={user.uid}
                onClick={() => switchUser(user.uid)}
                type="button"
              >
                <span>{user.initials}</span>
                <div>
                  <strong>{user.name}</strong>
                  <small>{user.uid}</small>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="test-card">
          <p className="section-label">Test live sync</p>
          <ol>
            <li>Open this app normally and choose <strong>user1</strong>.</li>
            <li>Open an incognito window and choose <strong>user2</strong>.</li>
            <li>Send messages in either window and confirm they appear in both.</li>
          </ol>
        </section>

        <p className="connection-pill">
          <span />
          {targetUser ? 'Connected' : 'Connecting'}
        </p>
      </aside>

      <section className="chat-stage">
        {error ? (
          <div className="error-card">
            <p className="eyebrow">Connection error</p>
            <h2>CometChat could not open the conversation.</h2>
            <p>{error}</p>
            <p>
              Confirm that <strong>user1</strong> and <strong>user2</strong>{' '}
              exist in your CometChat app and that the values in <code>.env</code>{' '}
              are correct.
            </p>
          </div>
        ) : targetUser ? (
          <div className="chat-frame">
            <div className="chat-header">
              <CometChatMessageHeader user={targetUser} />
            </div>
            <div className="message-list">
              <CometChatMessageList user={targetUser} hideReplyInThreadOption />
            </div>
            <div className="composer">
              <CometChatMessageComposer user={targetUser} />
            </div>
          </div>
        ) : (
          <LoadingScreen message={status} />
        )}
      </section>
    </main>
  )
}

function App() {
  if (getConfigIssues().length > 0) {
    return <SetupPanel />
  }

  return <ChatDemo />
}

export default App
