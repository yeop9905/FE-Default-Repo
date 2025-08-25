'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react'

interface MSWContextType {
  isRunning: boolean
  setRun: (run: boolean) => void
  isReady: boolean
}

const MSWContext = createContext<MSWContextType | undefined>(undefined)

interface MSWProviderProps {
  children: ReactNode
  run?: boolean // 초기 실행 여부
}

export default function MSWProvider({
  children,
  run = true,
}: MSWProviderProps) {
  const [isRunning, setIsRunning] = useState(run)
  const [isReady, setIsReady] = useState(false)
  const [worker, setWorker] = useState<any>(null)

  // 워커 초기화 (한 번만)
  useEffect(() => {
    const initMSW = async () => {
      if (
        typeof window !== 'undefined' &&
        process.env.NODE_ENV === 'development'
      ) {
        const { worker: mswWorker } = await import('./browser')
        setWorker(mswWorker)
      }
      setIsReady(true)
    }

    initMSW()
  }, [])

  // run 상태에 따라 MSW 시작/중지
  useEffect(() => {
    if (!worker || !isReady || typeof window === 'undefined') return

    if (isRunning) {
      worker.start({
        onUnhandledRequest: 'bypass',
      })
      console.log('[MSW] Started')
    } else {
      worker.stop()
      console.log('[MSW] Stopped')
    }

    return () => {
      if (worker) {
        worker.stop()
      }
    }
  }, [isRunning, worker, isReady])

  const setRun = (run: boolean) => {
    setIsRunning(run)
  }

  return (
    <MSWContext.Provider
      value={{
        isRunning,
        setRun,
        isReady,
      }}
    >
      {children}
    </MSWContext.Provider>
  )
}

// MSW 컨텍스트 훅
export function useMSW() {
  const context = useContext(MSWContext)
  if (context === undefined) {
    throw new Error('useMSW must be used within a MSWProvider')
  }
  return context
}

/**
 * 개발환경에서 MSW를 제어할 수 있는 컴포넌트입니다.
 * 필요한 컴포넌트에서 호출하여 사용하면 됩니다.
 * @returns ReactNode
 */
export function MSWControls() {
  const { isRunning, setRun, isReady } = useMSW()

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 9999,
        background: isRunning ? '#22c55e' : '#ef4444',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '6px',
        fontSize: '12px',
        fontFamily: 'monospace',
        cursor: 'pointer',
        userSelect: 'none',
      }}
      onClick={() => setRun(!isRunning)}
    >
      MSW: {isRunning ? 'ON' : 'OFF'} {!isReady && '(loading...)'}
    </div>
  )
}
