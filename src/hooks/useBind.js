import { getPath, setPath } from '../utils/helpers';
import { useApp } from '../context/AppContext';

export function useBind() {
  const { cfg, setCfg, toast } = useApp();

  function value(path) {
    const v = getPath(cfg, path);
    return v == null ? '' : v;
  }

  function change(path, opts = {}) {
    return (e) => {
      const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      setCfg((c) => {
        setPath(c, path, v);
        if (opts.dirty && c.groupsPublishedAt) c.groupsDirty = true;
      });
      if (opts.toastRel) toast(`${opts.toastRel} ${v ? 'released to everyone' : 'locked'}`);
      if (opts.toastRoom) toast(`${opts.toastRoom} room ${v ? 'opened' : 'closed'}`);
    };
  }

  return { value, change, cfg };
}
