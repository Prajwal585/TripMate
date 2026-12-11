interface FieldErrorProps {
  id: string
  message: string | undefined
}

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null
  return (
    <p id={id} className="error">
      {message}
    </p>
  )
}

export default FieldError
