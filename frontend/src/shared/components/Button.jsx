export const Button = ({
  children,
  type = 'button',
  onClick,
  loading = false,
  disabled = loading,
  className = '',
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex cursor-pointer items-center justify-center rounded-sm border bg-auto text-center text-blue-700${className}`}
    >
      {loading ? 'Đang xử lý...' : children}
    </button>
  );
};
