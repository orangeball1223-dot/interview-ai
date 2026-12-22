import { useState, useEffect } from 'react'
import { jsPDF } from 'jspdf'

function App() {
  const [page, setPage] = useState('profile')
  const [question, setQuestion] = useState('')
const [answer, setAnswer] = useState('')
const [status, setStatus] = useState('待機中')
const [history, setHistory] = useState([])
const [profileLoaded, setProfileLoaded] = useState(false)
const [resumeStatus, setResumeStatus] = useState('')
const [jobStatus, setJobStatus] = useState('')

  const [profile, setProfile] = useState({
    career: '',
    currentJob: '',
    achievements: '',
    strengths: '',
    weaknesses: '',
    desiredJob: '',
    reason: '',
    company: '',
    companyName: '',
    companyInfo: '',
    companyUrl: '',
  })
useEffect(() => {
  const savedProfile = localStorage.getItem('interviewProfile')

  if (savedProfile) {
    setProfile(JSON.parse(savedProfile))
  }
  setProfileLoaded(true)
}, [])
  useEffect(() => {
  if (!profileLoaded) return

  localStorage.setItem('interviewProfile', JSON.stringify(profile))
}, [profile, profileLoaded])

  const updateProfile = (key, value) => {
    setProfile({
      ...profile,
      [key]: value,
    })
  }

  if (page === 'review') {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={{
  background: '#142B49',
  padding: '28px',
  borderRadius: '14px',
  marginBottom: '30px',
}}>
  <h1 style={{
    color: '#FFFFFF',
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
  }}>
    面接の振り返り
  </h1>

  <p style={{
    color: '#CBD5E1',
    marginTop: '12px',
    fontSize: '15px',
  }}>
    AI面接での質問と回答を振り返りましょう。
  </p>
</div>
        {profile.companyName && (
  <div style={styles.companyCard}>
    <div style={{ fontSize: "14px", fontWeight: "bold", marginBottom: "8px" }}>
      🏢 面接実施企業
    </div>
    <div style={{ fontSize: "22px", fontWeight: "bold" }}>
      {profile.companyName}
    </div>
  </div>
)}

        {history.length === 0 ? (
          <p>まだ面接履歴がありません。</p>
        ) : (
          history.map((item, index) => (
            <div key={index} style={styles.answerBox}>
              <h3>Q{index + 1} 面接官の質問</h3>
              <p>{item.question}</p>

              <h3>AIおすすめ回答</h3>
              <p>{item.answer}</p>
            </div>
          ))
        )}

      <button
  style={{
    ...styles.mainButton,
    background: '#3B73C5',
    color: '#FFFFFF',
    padding: '14px 24px',
    borderRadius: '10px',
    fontWeight: '700',
    marginRight: '12px',
    boxShadow: '0 4px 12px rgba(59, 115, 197, 0.2)',
  }}
  onClick={() => window.print()}
>
  PDFで保存
</button>

<button
  style={{
    ...styles.mainButton,
    background: '#FFFFFF',
    color: '#142B49',
    border: '1px solid #CBD5E1',
    padding: '14px 24px',
    borderRadius: '10px',
    fontWeight: '600',
  }}
  onClick={() => setPage('profile')}
>
  プロフィールに戻る
</button>
      </div>
    </div>
  )
}
  if (page === 'interview') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{
  background: '#142B49',
  padding: '28px',
  borderRadius: '14px',
  marginBottom: '30px',
}}>
  <h1 style={{
    color: '#ffffff',
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
  }}>
    🎤 リアルタイム面接AI
  </h1>

  <p style={{
    color: '#CBD5E1',
    marginTop: '12px',
    fontSize: '15px',
  }}>
    面接官の質問を聞いて、AIが回答を生成します。
  </p>
</div>

          <button
            style={{
  ...styles.mainButton,
  background: '#FFFFFF',
  color: '#142B49',
  border: '1px solid #CBD5E1',
  padding: '14px 20px',
  borderRadius: '10px',
  fontWeight: '600',
  marginRight: '12px',
}}
            onClick={() => setPage('profile')}
          >
            ← プロフィールに戻る
          </button>
          <button
  style={{
  ...styles.mainButton,
  background: '#3B73C5',
  color: '#FFFFFF',
  border: 'none',
  padding: '14px 20px',
  borderRadius: '10px',
  fontWeight: '700',
  boxShadow: '0 4px 12px rgba(59, 115, 197, 0.2)',
}}
  onClick={() => setPage('review')}
>
  面接を終了して振り返る
</button>

          <hr />

          <h2>面接画面</h2>

          <div style={styles.questionBox}>
            <h3>面接官の質問</h3>
            <p>{question || 'ここに音声認識した質問が表示されます。'}</p>
          </div>

          <div style={styles.answerBox}>
            <h3>🤖 AIおすすめ回答</h3>
            <p>{answer || 'ここにAI回答が表示されます。'}</p>
          </div>

          <button
  style={{
  ...styles.mainButton,
  background: '#3B73C5',
  color: '#ffffff',
  padding: '16px 28px',
  borderRadius: '12px',
  fontSize: '16px',
  fontWeight: '700',
  boxShadow: '0 6px 18px rgba(59, 115, 197, 0.25)',
}}
  onClick={() => {
    alert('ボタン押せた！')
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert('このブラウザでは音声認識が使えません')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'ja-JP'
    recognition.interimResults = false
    recognition.continuous = false

    recognition.onresult = async (event) => {
      const text = event.results[0][0].transcript
      setQuestion(text)

      try {
        const response = await fetch('https://interview-ai-ycc4.onrender.com/api/interview', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            profile,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          alert(data.error || 'AI回答の生成に失敗しました')
          return
        }

        setAnswer(data.answer)
setStatus('回答できました')
setHistory((prev) => [
  ...prev,
  {
    question: text,
    answer: data.answer,
  },
])
} catch (error) {
        console.error(error)
        alert('AIとの通信に失敗しました')
      }
    }
recognition.onerror = (event) => {
  console.error('音声認識エラー:', event.error)
  alert('音声認識エラー: ' + event.error)
}
    recognition.start()
  }}
>
  🎤 音声認識を開始
</button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div
  style={{
    background: '#142B49',
    padding: '24px',
    borderRadius: '14px',
    marginBottom: '30px',
    color: '#ffffff',
  }}
>
  <h1 style={{ color: '#ffffff', margin: 0 }}>
    面接AI
  </h1>

  <p style={{ color: '#CBD5E1', marginTop: '10px' }}>
    リアルタイム面接をAIがサポート
  </p>
</div>

        
<div style={{
  background: '#F8FAFC',
  border: '1px solid #DBEAFE',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '28px',
  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
}}>
      <h2 style={{
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '24px',
  color: '#142B49',
  fontSize: '22px',
}}>
  <span style={{
    background: '#3B73C5',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
  }}>
    STEP 01
  </span>
  履歴書・職務経歴書
</h2>

        <div className="resume-upload-box" style={styles.uploadBox}>
          <p>📎 履歴書・職務経歴書をアップロード</p>
          <label style={{ display: 'inline-block', padding: '12px 20px', background: '#111827', color: '#fff', borderRadius: '8px', cursor: 'pointer' }}>
  📎 PDFを選択
  <input
    type="file"
    accept=".pdf"
    style={{ display: 'none' }}
    onChange={async (e) => {
  const file = e.target.files[0]

  if (!file) return

  const formData = new FormData()
  formData.append('pdf', file)
setResumeStatus('PDFを読み込んでいます…')
  try {
    const response = await fetch('https://interview-ai-ycc4.onrender.com/api/pdf', {
      method: 'POST',
      body: formData,
    })

    const data = await response.json()

if (!response.ok) {
  setResumeStatus('PDFの読み取りに失敗しました')
  alert(data.error || 'PDFの読み取りに失敗しました')
  return
}
setResumeStatus('AIが内容を解析しています…')
    const analyzeResponse = await fetch('https://interview-ai-ycc4.onrender.com/api/analyze-profile', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    pdfText: data.text,
  }),
})

const analyzedProfile = await analyzeResponse.json()

if (!analyzeResponse.ok) {
  setResumeStatus('AIによるプロフィール解析に失敗しました')
  alert(analyzedProfile.error || 'プロフィール解析に失敗しました')
  return
}

setProfile((prev) => ({
  ...prev,
  ...analyzedProfile,
}))
setResumeStatus('解析が完了しました！')
alert('PDFの内容をプロフィールに反映しました！')
} catch (error) {
  setResumeStatus('通信エラーが発生しました')
    alert('PDFサーバーとの通信に失敗しました')
  }
}}
  />
</label>
         <p style={styles.smallText}>
  ※ PDFをアップロードすると、内容をAIが解析してプロフィールに反映します。
</p>

{resumeStatus && (
  <div
    role="status"
    aria-live="polite"
    style={{
      background: '#EFF6FF',
      color: '#1D4ED8',
      padding: '14px 18px',
      borderRadius: '10px',
      marginTop: '16px',
      fontSize: '14px',
      fontWeight: '600',
      border: '1px solid #BFDBFE',
    }}
  >
    {resumeStatus}
  </div>
)}
        </div>
            </div>
<div style={{
  background: '#F8FAFC',
  border: '1px solid #DBEAFE',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '28px',
  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
}}>
        <h2 style={{
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '24px',
  color: '#142B49',
  fontSize: '22px',
}}>
  <span style={{
    background: '#3B73C5',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
  }}>
    STEP 02
  </span>
  あなたについて
</h2>

        <label>職歴</label>
        <textarea
          placeholder="これまでの職歴を入力してください"
          value={profile.career}
          onChange={(e) => updateProfile('career', e.target.value)}
        />

        <label>現在の仕事内容</label>
        <textarea
          placeholder="現在どのような仕事をしていますか？"
          value={profile.currentJob}
          onChange={(e) => updateProfile('currentJob', e.target.value)}
        />

        <label>実績</label>
        <textarea
          placeholder="仕事で達成したこと、数字で表せる実績など"
          value={profile.achievements}
          onChange={(e) =>
            updateProfile('achievements', e.target.value)
          }
        />

        <label>強み</label>
        <textarea
          placeholder="あなたの強みを入力してください"
          value={profile.strengths}
          onChange={(e) => updateProfile('strengths', e.target.value)}
        />

        <label>弱み</label>
        <textarea
          placeholder="あなたの弱みを入力してください"
          value={profile.weaknesses}
          onChange={(e) =>
            updateProfile('weaknesses', e.target.value)
          }
        />

        <label>志望職種</label>
        <input
          placeholder="例：法人営業"
          value={profile.desiredJob}
          onChange={(e) =>
            updateProfile('desiredJob', e.target.value)
          }
        />

        <label>転職理由</label>
        <textarea
          placeholder="転職を考えた理由を入力してください"
          value={profile.reason}
          onChange={(e) => updateProfile('reason', e.target.value)}
        />
        </div>
<div style={{
  background: '#F8FAFC',
  border: '1px solid #DBEAFE',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '28px',
  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)',
}}>
        <h2 style={{
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '24px',
  color: '#142B49',
  fontSize: '22px',
}}>
  <span style={{
    background: '#3B73C5',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
  }}>
    STEP 03
  </span>
  選考企業
</h2>
<label style={{ display: 'block', marginTop: '20px' }}>
  求人票PDF
</label>

<label
  style={{
    display: 'inline-block',
    padding: '12px 20px',
    background: '#111827',
    color: '#fff',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '20px',
  }}
>
  📄 求人票PDFを選択

  <input
  type="file"
  accept=".pdf"
  style={{ display: 'none' }}
  onChange={async (e) => {
    const file = e.target.files[0]

    if (!file) return

    const formData = new FormData()
    formData.append('pdf', file)
setJobStatus('求人票PDFを読み込んでいます…')
    try {
      const response = await fetch('https://interview-ai-ycc4.onrender.com/api/pdf', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setJobStatus('求人票PDFの読み取りに失敗しました')
        alert(data.error || '求人票PDFの読み取りに失敗しました')
        return
      }
setJobStatus('AIが求人票を解析しています…')
      const analyzeResponse = await fetch('https://interview-ai-ycc4.onrender.com/api/analyze-job', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    pdfText: data.text,
  }),
})

const analyzedJob = await analyzeResponse.json()

if (!analyzeResponse.ok) {
  setJobStatus('AIによる求人票解析に失敗しました')
  alert(analyzedJob.error || '求人票の解析に失敗しました')
  return
}

console.log("企業名チェック:", analyzedJob.companyName)
const fallbackCompanyName =
  analyzedJob.companyName ||
  analyzedJob.companyInfo?.match(/企業名[:：]\s*([^\n*]+)/)?.[1]?.trim() ||
  ''
setProfile((prev) => ({
  ...prev,
  companyInfo: analyzedJob.companyInfo,
companyName: fallbackCompanyName || prev.companyName,
company: fallbackCompanyName || prev.company,
}))
console.log("企業名:", analyzedJob.companyName)

setJobStatus('求人票の解析が完了しました！')
alert('求人票の内容を企業情報に反映しました！')
      
    } catch (error) {
      console.error(error)
      setJobStatus('通信エラーが発生しました')
      alert('求人票PDFサーバーとの通信に失敗しました')
    }
  }}
/>
</label>
{jobStatus && (
  <div
    role="status"
    aria-live="polite"
    style={{
      background: '#EFF6FF',
      color: '#1D4ED8',
      padding: '14px 18px',
      borderRadius: '10px',
      marginTop: '16px',
      marginBottom: '20px',
      fontSize: '14px',
      fontWeight: '600',
      border: '1px solid #BFDBFE',
    }}
  >
    {jobStatus}
  </div>
)}
        <label>志望企業</label>
        
        <input
          placeholder="例：株式会社〇〇"
          value={profile.company}
          onChange={(e) => updateProfile('company', e.target.value)}
        />

        <label>企業情報</label>
        <textarea
          placeholder="企業理念、仕事内容、求人内容、求める人物像などを入力してください"
          value={profile.companyInfo}
          onChange={(e) =>
            updateProfile('companyInfo', e.target.value)
          }
        />

        <label>企業HP・求人ページURL</label>
        <input
          placeholder="https://..."
          value={profile.companyUrl}
          onChange={(e) =>
            updateProfile('companyUrl', e.target.value)
          }
        />

        <button
          style={styles.startButton}
          onClick={() => setPage('interview')}
        >
          面接を開始する →
        </button>

        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#0B1220',
    padding: '40px 20px',
    fontFamily: 'Arial, sans-serif',
  },

 card: {
  maxWidth: '960px',
  margin: '0 auto',
  background: '#ffffff',
  padding: '48px',
  borderRadius: '20px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
},

  subTitle: {
    color: '#666',
    marginBottom: '35px',
  },

  uploadBox: {
    border: '2px dashed #bbb',
    borderRadius: '12px',
    padding: '30px',
    textAlign: 'center',
    marginBottom: '35px',
  },

  smallText: {
    fontSize: '12px',
    color: '#888',
  },

 questionBox: {
  background: '#F8FAFC',
  padding: '28px',
  borderRadius: '14px',
  marginBottom: '24px',
  border: '1px solid #E2E8F0',
  borderLeft: '5px solid #3B73C5',
  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
},

  answerBox: {
  background: '#EFF6FF',
  padding: '28px',
  borderRadius: '14px',
  marginBottom: '25px',
  border: '1px solid #BFDBFE',
  borderLeft: '5px solid #2563EB',
  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
},

  mainButton: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '20px',
  },
startButton: {
  width: '100%',
  padding: '18px',
  marginTop: '30px',
  background: '#3B73C5',
  color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  fontSize: '18px',
  fontWeight: '700',
  cursor: 'pointer',
  boxShadow: '0 6px 18px rgba(59, 115, 197, 0.25)',
},
  companyCard: {
    background: '#f0f7ff',
    border: '1px solid #dbeafe',
    borderRadius: '12px',
    padding: '20px',
    margin: '20px 0 30px 0',
    textAlign: 'center',
  },
}

export default App
