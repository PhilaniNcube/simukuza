import { DesktopDropdown } from "./desktop-dropdown";
import { PRIMARY_NAV_ITEMS } from "./nav-config";
import { GroupActiveIndicator, NavLink } from "./nav-link";
import styles from "./header.module.css";

export function DesktopNav() {
  return (
    <nav aria-label="Primary" className={styles.desktopNav}>
      <ul className={styles.navList}>
        {PRIMARY_NAV_ITEMS.map((item) => {
          if (item.type === "group") {
            return (
              <DesktopDropdown
                key={item.id}
                group={item}
                activeIndicator={
                  <GroupActiveIndicator matchPrefixes={item.matchPrefixes} />
                }
              />
            );
          }

          return (
            <li key={item.id} className={styles.navItem}>
              <NavLink
                href={item.href}
                label={item.label}
                matchPrefixes={item.matchPrefixes}
              />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
