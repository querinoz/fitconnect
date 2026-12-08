export type ZenithModule = {
  id: string;
  title: string;
  route?: string;
  requiredPermission?: string;
};

export function visibleModules(modules: readonly ZenithModule[], permissions: ReadonlySet<string>): ZenithModule[] {
  return modules.filter(
    (module) => !module.requiredPermission || permissions.has(module.requiredPermission)
  );
}
