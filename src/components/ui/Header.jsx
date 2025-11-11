import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/signin');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isActive = (path) => {
    return location?.pathname === path;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <Link to={user ? "/project-dashboard" : "/"} className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Icon name="Wrench" size={24} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Bildit AI</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Intelligent Build Guide Generation
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link
                  to="/project-dashboard"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/project-dashboard')
                      ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  <Icon name="Layout" size={16} />
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/project-upload"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/project-upload')
                      ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  <Icon name="Upload" size={16} />
                  <span>Upload Project</span>
                </Link>

                {/* User Profile Dropdown */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 px-3 py-2 rounded-md bg-accent/20">
                    <Icon name="User" size={16} className="text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {user?.email?.split('@')?.[0] || 'User'}
                    </span>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    iconName="LogOut"
                    iconPosition="left"
                    onClick={handleSignOut}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Sign Out
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/signin"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/signup">
                  <Button variant="default" size="sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Icon name={mobileMenuOpen ? "X" : "Menu"} size={20} />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="space-y-3">
              {user ? (
                <>
                  <Link
                    to="/project-dashboard"
                    className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/project-dashboard')
                        ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon name="Layout" size={16} />
                    <span>Dashboard</span>
                  </Link>

                  <Link
                    to="/project-upload"
                    className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/project-upload')
                        ? 'bg-primary/10 text-primary' :'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon name="Upload" size={16} />
                    <span>Upload Project</span>
                  </Link>

                  <div className="border-t border-border pt-3 mt-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Icon name="User" size={16} className="text-muted-foreground" />
                        <span className="text-sm font-medium text-foreground">
                          {user?.email?.split('@')?.[0] || 'User'}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        iconName="LogOut"
                        onClick={() => {
                          handleSignOut();
                          setMobileMenuOpen(false);
                        }}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        Sign Out
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button variant="default" size="sm" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;