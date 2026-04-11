import { Outlet } from 'react-router-dom';
import { PlatformSidebar } from './PlatformSidebar';
import { Header } from './Header';
import '../styles/index.css';

export function PlatformLayout() {
  return (
    <div className="app-shell">
      <PlatformSidebar />
      <div className="app-main">
        <Header />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
