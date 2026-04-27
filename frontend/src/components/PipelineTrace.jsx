const STEPS = [
  { id: 'load_memory',        label: 'Memory',       icon: '🧠', color: '#6366f1', mode: 'state' },
  { id: 'detect_phase',       label: 'Phase',        icon: '🌙', color: '#8b5cf6', mode: 'logic' },
  { id: 'predict_energy',     label: 'Energy',       icon: '⚡', color: '#a78bfa', mode: 'logic' },
  { id: 'map_symptoms',       label: 'Symptoms',     icon: '💫', color: '#ec4899', mode: 'llm'   },
  { id: 'analyze_pcos',       label: 'PCOS',         icon: '🔍', color: '#f59e0b', mode: 'logic' },
  { id: 'performance_plan',   label: 'Plan',         icon: '📋', color: '#10b981', mode: 'logic' },
  { id: 'generate_character', label: 'Character',    icon: '🎭', color: '#f472b6', mode: 'llm'   },
  { id: 'generate_story',     label: 'Story',        icon: '📖', color: '#fb923c', mode: 'llm'   },
  { id: 'validate',           label: 'Validate',     icon: '✅', color: '#4ade80', mode: 'llm'   },
  { id: 'save_memory',        label: 'Save',         icon: '💾', color: '#6366f1', mode: 'state' },
]

const MODE_COLORS = { logic: '#4ade80', llm: '#f472b6', state: '#6366f1' }

export default function PipelineTrace() {
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, padding:'16px 20px' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
        <p style={{ fontSize:12, fontWeight:700, color:'var(--accent)', textTransform:'uppercase', letterSpacing:1 }}>
          🔗 MCP + LangGraph Pipeline
        </p>
        <div style={{ display:'flex', gap:10 }}>
          {Object.entries(MODE_COLORS).map(([mode, color]) => (
            <span key={mode} style={{ fontSize:11, color, display:'flex', alignItems:'center', gap:4 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:color, display:'inline-block' }} />
              {mode}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:0, overflowX:'auto', paddingBottom:4 }}>
        {STEPS.map((step, i) => (
          <div key={step.id} style={{ display:'flex', alignItems:'center', flexShrink:0 }}>
            <div style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:4,
              padding:'8px 10px', borderRadius:10,
              background:`${step.color}12`,
              border:`1px solid ${step.color}33`,
              minWidth:64,
            }}>
              <span style={{ fontSize:16 }}>{step.icon}</span>
              <span style={{ fontSize:10, color: step.color, fontWeight:600, whiteSpace:'nowrap' }}>{step.label}</span>
              <span style={{ fontSize:9, color: MODE_COLORS[step.mode], textTransform:'uppercase', letterSpacing:0.5 }}>{step.mode}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ width:16, height:1, background:'var(--border)', flexShrink:0, margin:'0 2px' }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
