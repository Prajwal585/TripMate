import type { Member } from '../types'
import { describeBalance } from '../utils/balances'

interface BalanceListProps {
  members: Member[]
  balances: Record<string, number>
}

function getClassName(balance: number): string {
  if (balance > 0) return 'positive'
  if (balance < 0) return 'negative'
  return 'neutral'
}

function BalanceList({ members, balances }: BalanceListProps) {
  return (
    <section aria-labelledby="balances-heading">
      <h2 id="balances-heading">Balances</h2>
      <ul className="balances">
        {members.map((member) => {
          const balance = balances[member.id] ?? 0
          return (
            <li key={member.id} className="card">
              <span className="member-name">{member.name}</span>
              {/* The words explain the status, so colour is only extra */}
              <span className={getClassName(balance)}>{describeBalance(balance)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default BalanceList
