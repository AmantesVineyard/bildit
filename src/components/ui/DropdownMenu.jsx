import React, { useState, useRef, useEffect, useContext } from 'react';
import { cn } from '../../utils/cn';

// Main DropdownMenu context
const DropdownMenuContext = React.createContext();

// Main DropdownMenu component
const DropdownMenu = ({ children, open: controlledOpen, onOpenChange }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  
  const setOpen = (newOpen) => {
    if (!isControlled) {
      setInternalOpen(newOpen);
    }
    onOpenChange?.(newOpen);
  };

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </DropdownMenuContext.Provider>
  );
};

// DropdownMenuTrigger component
const DropdownMenuTrigger = React.forwardRef(({ 
  children, 
  asChild = false, 
  className, 
  ...props 
}, ref) => {
  const context = React.useContext(DropdownMenuContext);
  
  if (!context) {
    throw new Error('DropdownMenuTrigger must be used within DropdownMenu');
  }
  
  const { open, setOpen } = context;
  
  const handleClick = (e) => {
    e?.preventDefault();
    setOpen(!open);
  };
  
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      onClick: handleClick,
      'aria-expanded': open,
      'aria-haspopup': 'menu',
      ...props
    });
  }
  
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      onClick={handleClick}
      aria-expanded={open}
      aria-haspopup="menu"
      {...props}
    >
      {children}
    </button>
  );
});

DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

// DropdownMenuContent component
const DropdownMenuContent = React.forwardRef(({ 
  children, 
  className, 
  align = 'start',
  alignOffset = 0,
  ...props 
}, ref) => {
  const context = React.useContext(DropdownMenuContext);
  const contentRef = useRef(null);
  
  if (!context) {
    throw new Error('DropdownMenuContent must be used within DropdownMenu');
  }
  
  const { open, setOpen } = context;
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (contentRef?.current && !contentRef?.current?.contains(event?.target)) {
        setOpen(false);
      }
    };
    
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open, setOpen]);
  
  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event?.key === 'Escape') {
        setOpen(false);
      }
    };
    
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, setOpen]);
  
  if (!open) return null;
  
  const alignmentClasses = {
    start: 'left-0',
    center: 'left-1/2 transform -translate-x-1/2',
    end: 'right-0'
  };
  
  return (
    <div
      ref={(node) => {
        contentRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      }}
      className={cn(
        'absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg',
        'data-[state=open]:animate-in data-[state=closed]:animate-out',
        'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
        'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
        'top-full mt-1',
        alignmentClasses?.[align],
        className
      )}
      role="menu"
      aria-orientation="vertical"
      data-state={open ? 'open' : 'closed'}
      {...props}
    >
      {children}
    </div>
  );
});

DropdownMenuContent.displayName = 'DropdownMenuContent';

// DropdownMenuItem component
const DropdownMenuItem = React.forwardRef(({ 
  children, 
  className, 
  disabled = false,
  onClick,
  ...props 
}, ref) => {
  const context = React.useContext(DropdownMenuContext);
  
  if (!context) {
    throw new Error('DropdownMenuItem must be used within DropdownMenu');
  }
  
  const { setOpen } = context;
  
  const handleClick = (e) => {
    if (!disabled) {
      onClick?.(e);
      setOpen(false);
    }
  };
  
  return (
    <div
      ref={ref}
      role="menuitem"
      className={cn(
        'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors',
        'focus:bg-accent focus:text-accent-foreground',
        'hover:bg-accent hover:text-accent-foreground',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      onClick={handleClick}
      tabIndex={disabled ? -1 : 0}
      {...props}
    >
      {children}
    </div>
  );
});

DropdownMenuItem.displayName = 'DropdownMenuItem';

// DropdownMenuSeparator component
const DropdownMenuSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    role="separator"
    {...props}
  />
));

DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

// DropdownMenuLabel component
const DropdownMenuLabel = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('px-2 py-1.5 text-sm font-semibold text-foreground', className)}
    {...props}
  />
));

DropdownMenuLabel.displayName = 'DropdownMenuLabel';

// Export all components
export default DropdownMenu;
export { 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
};