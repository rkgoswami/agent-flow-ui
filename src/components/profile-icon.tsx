import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";

interface ProfileIconProps {
  imageUrl?: string;
  alt?: string;
  fallbackText?: string;
  className?: string;
}

export default function ProfileIcon({
  imageUrl,
  alt = "User profile",
  fallbackText = "U",
  className = "h-8 w-8",
}: ProfileIconProps) {
  return (
    <Avatar 
      className={`${className} relative`} 
      style={{ 
        position: 'relative', 
        zIndex: 9999, 
        isolation: 'isolate' // Create a new stacking context
      }}
    >
      {imageUrl ? (
        <AvatarImage 
          src={imageUrl} 
          alt={alt} 
          style={{ position: 'relative', zIndex: 9999 }}
        />
      ) : (
        <AvatarImage 
          src="" 
          alt={alt} 
          style={{ position: 'relative', zIndex: 9999 }}
        />
      )}
      <AvatarFallback 
        className="bg-primary text-primary-foreground relative" 
        style={{ 
          position: 'relative', 
          zIndex: 9999,
          boxShadow: '0 0 0 2px #fff' // Add a white outline to make it more visible
        }}
      >
        {fallbackText || <User className="h-4 w-4" />}
      </AvatarFallback>
    </Avatar>
  );
}
