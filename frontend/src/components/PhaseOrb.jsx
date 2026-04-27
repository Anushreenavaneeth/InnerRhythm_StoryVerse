export default function PhaseOrb({ phase, color }) {
  return (
    <div style={{
      width: 80,
      height: 80,
      borderRadius: '50%',
      background: `radial-gradient(circle at 35% 35%, ${color.from}cc, ${color.to})`,
      border: `2px solid ${color.from}66`,
      boxShadow: `0 0 30px ${color.from}44`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 32,
      flexShrink: 0,
    }}>
      {color.icon}
    </div>
  )
}
