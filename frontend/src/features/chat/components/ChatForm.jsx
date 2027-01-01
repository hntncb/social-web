import { Button } from '@/shared/components/Button'

export const ChatForm = ({
    message,
    setMessage,
    messages,
    sendMessage,
    bottomRef
}) => {
    const userId = localStorage.getItem("current_id");
    return (
        <div className="h-screen flex flex-col bg-gray-400 overflow-hidden">
            <main className="flex-1 min-h-0 flex flex-col p-2 gap-3">

                <div className="bg-green-950 flex-1 min-h-0 p-5 overflow-y-auto">
                    {messages.map((msg) => (
                        <div key={msg.clientMessageId || msg.id}
                        className={`flex flex-col ${
                            msg.senderId === userId
                                ? "items-end"
                                : "items-start"
                        }`}
                        >
                            <div
                                className={`p-3 rounded flex w-fit ${
                                    msg.senderId === userId
                                    ? "bg-blue-300"
                                    : "bg-white"
                                }`}
                            >
                                <p>{msg.content}</p>

                                {msg.status === 'sending' && (
                                    <small className="text-gray-500">
                                        Đang gửi...
                                    </small>
                                )}

                                {msg.status === 'failed' && (
                                    <small className="text-red-500">
                                        Gửi thất bại
                                    </small>
                                )}
                            </div>
                            <div>
                                <p className='text-amber-50 opacity-50'>{msg.updatedAt}</p>
                            </div>
                            <div ref={bottomRef}/>
                        </div>
                    ))}
                </div>

                <div className="flex gap-2 shrink-0">
                    <textarea
                        name="message"
                        value={message}
                        placeholder="Nhập nội dung"
                        rows={1}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                sendMessage()
                            }
                        }}
                        className="bg-amber-50 flex-1 p-2 rounded resize-none"
                        onChange={(e) => setMessage(e.target.value)}
                    />

                    <Button onClick={sendMessage}>
                        Send
                    </Button>

                    <div ref={bottomRef}/>
                </div>

            </main>
        </div>
    )
}