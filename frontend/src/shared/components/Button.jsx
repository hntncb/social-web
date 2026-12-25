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
      className={`flex cursor-pointer items-center justify-center rounded-sm text-center ${className} border`}
    >
      {loading ? 'Đang xử lý...' : children}
    </button>
  );
};
