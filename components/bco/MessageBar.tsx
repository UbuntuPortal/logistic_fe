import { messagesData } from "@/data/messagesData";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const MessageBar = () => {
  return (
    <div className="text-[#323F4B] space-y-4">
      <h3 className="sr-only">Messages</h3>
      <div className="flex overflow-auto space-y-4">
        {messagesData.map(({ id, name, message, avatar }) => (
          <div key={id} className="flex items-start gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback>
                {name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{name}</p>
              <p className="text-sm text-muted-foreground truncate">
                {message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default MessageBar;
