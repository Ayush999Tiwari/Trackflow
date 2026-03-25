import type { User, Collaborator } from '../types/task'

interface AvatarProps {
  user: User | Collaborator | { initials: string; color: string; name?: string }
  size?: number
  ring?: boolean
  className?: string
}

export default function Avatar({ user, size = 26, ring = true, className = '' }: AvatarProps) {
  return (
    <div
      title={'name' in user ? user.name : user.initials}
      className={`
        flex items-center justify-center rounded-full
        font-mono font-black tracking-tighter shrink-0 select-none
        ${ring ? 'ring-2 ring-bg-primary' : ''}
        ${className}
      `}
      style={{
        width:size,
        height:size,
        fontSize:Math.round(size * 0.36),
        background: user.color,
        color: '#fff',
      }}
    >
      {user.initials}
    </div>
  )
}
