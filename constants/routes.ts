function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

const ROOTS_AUTH = "/auth";
const ROOTS_HOME = "";
const ROOTS_PROFILE = "/profile";
const ROOTS_BCO = "/bco";
const ROOTS_FF = "/ff";
const ROOTS_LSP = "/lsp";

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, "/login"),
  register: path(ROOTS_AUTH, "/register"),
  verifyAccount: path(ROOTS_AUTH, "/verify-account"),
};

export const PATH_HOME = {
  root: ROOTS_HOME,
};

export const PATH_PROFILE = {
  root: ROOTS_PROFILE,
};

export const PATH_BCO = {
  root: ROOTS_BCO,
  analytics: path(ROOTS_BCO, "/analytics"),
  helpCenter: path(ROOTS_BCO, "/help-center"),
  messaging: path(ROOTS_BCO, "/messaging"),
  settings: path(ROOTS_BCO, "/settings"),
  request: {
    root: path(ROOTS_BCO, "/request"),
    create: path(ROOTS_BCO, "/request/create"),
  },
  requests: {
    root: path(ROOTS_BCO, "/requests"),
    create: path(ROOTS_BCO, "/requests/create"),
  },
  shipments: {
    root: path(ROOTS_BCO, "/shipments"),
    create: path(ROOTS_BCO, "/shipments/create"),
  },
  vendors: {
    root: path(ROOTS_BCO, "/vendors"),
    create: path(ROOTS_BCO, "/vendors/create"),
    details: (id: string): string => path(ROOTS_BCO, `/vendors/${id}`),
    edit: (id: string): string => path(ROOTS_BCO, `/vendors/${id}/edit`),
    payments: path(ROOTS_BCO, "/vendors/payments"),
  },
  workflows: {
    root: path(ROOTS_BCO, "/workflows"),
    details: path(ROOTS_BCO, "/workflows/details"),
  },
};

export const PATH_FF = {
  root: ROOTS_FF,
  analytics: path(ROOTS_FF, "/analytics"),
  chartering: path(ROOTS_FF, "/chartering"),
  helpCenter: path(ROOTS_FF, "/help-center"),
  messaging: path(ROOTS_FF, "/messaging"),
  settings: path(ROOTS_FF, "/settings"),
  tracking: path(ROOTS_FF, "/tracking"),
  request: {
    root: path(ROOTS_FF, "/request"),
    details: (id: string): string => path(ROOTS_FF, `/request/${id}`),
  },
  shipments: {
    root: path(ROOTS_FF, "/shipments"),
    create: path(ROOTS_FF, "/shipments/create"),
    details: (id: string): string => path(ROOTS_FF, `/shipments/${id}`),
    edit: (id: string): string => path(ROOTS_FF, `/shipments/${id}/edit`),
  },
  vendors: {
    root: path(ROOTS_FF, "/vendors"),
    create: path(ROOTS_FF, "/vendors/create"),
    details: (id: string): string => path(ROOTS_FF, `/vendors/${id}`),
    edit: (id: string): string => path(ROOTS_FF, `/vendors/${id}/edit`),
    payments: path(ROOTS_FF, "/vendors/payments"),
  },
  workflow: {
    root: path(ROOTS_FF, "/workflow"),
    details: (id: string): string => path(ROOTS_FF, `/workflow/${id}`),
  },
};

export const PATH_LSP = {
  root: ROOTS_LSP,
  analytics: path(ROOTS_LSP, "/analytics"),
  helpCenter: path(ROOTS_LSP, "/help-center"),
  messaging: path(ROOTS_LSP, "/messaging"),
  settings: path(ROOTS_LSP, "/settings"),
  shipments: path(ROOTS_LSP, "/shipments"),
  workflows: path(ROOTS_LSP, "/workflows"),
  workflowss: path(ROOTS_LSP, "/workflowss"), // Note: appears to be a typo in your app structure
};

// PATHE COMIG SOON

export const PATH_COMING_SOON = "/";
