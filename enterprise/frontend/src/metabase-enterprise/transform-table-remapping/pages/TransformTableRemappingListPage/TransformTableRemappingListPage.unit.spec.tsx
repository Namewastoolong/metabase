import userEvent from "@testing-library/user-event";
import fetchMock from "fetch-mock";

import {
  setupDatabasesEndpoints,
  setupDeleteTransformTableRemappingEndpoint,
  setupListTransformTableRemappingsEndpoint,
  setupListTransformTableRemappingsEndpointError,
} from "__support__/server-mocks";
import { mockSettings } from "__support__/settings";
import { createMockState } from "__support__/state";
import {
  mockGetBoundingClientRect,
  renderWithProviders,
  screen,
  waitFor,
  within,
} from "__support__/ui";
import { Route } from "metabase/router";
import * as Urls from "metabase/urls";
import type { TransformTableRemapping } from "metabase-types/api";
import {
  createMockDatabase,
  createMockRemoteSyncWorktree,
  createMockTransformTableRemapping,
  createMockTransformTableRemappingCreator,
  createMockUser,
} from "metabase-types/api/mocks";

import { TransformTableRemappingListPage } from "./TransformTableRemappingListPage";

const POSTGRES = createMockDatabase({
  id: 1,
  name: "Warehouse",
  engine: "postgres",
  features: ["schemas"],
});

const SNOWFLAKE = createMockDatabase({
  id: 2,
  name: "Shop",
  engine: "snowflake",
  features: ["schemas"],
});

const ORDERS_REMAPPING = createMockTransformTableRemapping({
  id: 1,
  database_id: 1,
});

const CARTS_REMAPPING = createMockTransformTableRemapping({
  id: 2,
  database_id: 2,
  from_schema: "sales",
  from_table_name: "carts",
  to_schema: "dev",
  to_table_name: "carts_copy",
  creator: createMockTransformTableRemappingCreator({
    first_name: "Ada",
    last_name: "Lovelace",
    common_name: "Ada Lovelace",
  }),
});

type SetupOpts = {
  remappings?: TransformTableRemapping[];
  isAdmin?: boolean;
  isDefaultWorktree?: boolean;
  isRemappingEnabled?: boolean;
  hasError?: boolean;
};

function setup({
  remappings = [],
  isAdmin = true,
  isDefaultWorktree = true,
  isRemappingEnabled = true,
  hasError = false,
}: SetupOpts = {}) {
  mockGetBoundingClientRect({ width: 1200, height: 600 });
  setupDatabasesEndpoints([POSTGRES, SNOWFLAKE]);
  if (hasError) {
    setupListTransformTableRemappingsEndpointError();
  } else {
    setupListTransformTableRemappingsEndpoint(remappings);
  }
  remappings.forEach(({ id }) =>
    setupDeleteTransformTableRemappingEndpoint(id),
  );

  renderWithProviders(
    <Route
      path={Urls.transformTableRemappingList()}
      element={<TransformTableRemappingListPage />}
    />,
    {
      withRouter: true,
      initialRoute: Urls.transformTableRemappingList(),
      storeInitialState: createMockState({
        currentUser: createMockUser({
          is_superuser: isAdmin,
          worktree: createMockRemoteSyncWorktree({
            is_default: isDefaultWorktree,
          }),
        }),
        settings: mockSettings({
          "transform-table-remapping-enabled": isRemappingEnabled,
        }),
      }),
    },
  );
}

async function findRow(name: string) {
  const rows = await screen.findAllByRole("row");
  const row = rows.find((row) => within(row).queryByText(name) != null);
  if (row == null) {
    throw new Error(`No row with ${name}`);
  }
  return row;
}

describe("TransformTableRemappingListPage", () => {
  it("lists the remappings", async () => {
    setup({ remappings: [ORDERS_REMAPPING, CARTS_REMAPPING] });

    const ordersRow = await findRow("public.orders");
    expect(within(ordersRow).getByText("Warehouse")).toBeInTheDocument();
    expect(
      within(ordersRow).getByText("staging.orders_copy"),
    ).toBeInTheDocument();
    expect(within(ordersRow).getByText("Testy Tableton")).toBeInTheDocument();

    const cartsRow = await findRow("sales.carts");
    expect(within(cartsRow).getByText("Shop")).toBeInTheDocument();
    expect(within(cartsRow).getByText("dev.carts_copy")).toBeInTheDocument();
    expect(within(cartsRow).getByText("Ada Lovelace")).toBeInTheDocument();
  });

  it("filters the remappings by search", async () => {
    setup({ remappings: [ORDERS_REMAPPING, CARTS_REMAPPING] });
    await findRow("public.orders");

    await userEvent.type(screen.getByPlaceholderText("Search..."), "carts_c");
    await waitFor(() => {
      expect(screen.queryByText("public.orders")).not.toBeInTheDocument();
    });
    expect(screen.getByText("dev.carts_copy")).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText("Search..."), "zzz");
    expect(
      await screen.findByText("No table remappings found"),
    ).toBeInTheDocument();
  });

  it("shows an empty state without remappings", async () => {
    setup();

    expect(
      await screen.findByText("No table remappings yet"),
    ).toBeInTheDocument();
  });

  it("lists the remappings when remapping is off", async () => {
    setup({ remappings: [ORDERS_REMAPPING], isRemappingEnabled: false });

    const row = await findRow("public.orders");
    expect(
      within(row).getByRole("button", { name: "Table remapping options" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Table remapping is turned off"),
    ).not.toBeInTheDocument();
  });

  it("links to the settings when remapping is off and there are no remappings", async () => {
    setup({ isRemappingEnabled: false });

    expect(
      await screen.findByText("Table remapping is turned off"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to settings" }),
    ).toHaveAttribute("href", Urls.dataStudioSettings());
  });

  it("doesn't say that remapping is off in a worktree, where it is always on", async () => {
    setup({ isDefaultWorktree: false, isRemappingEnabled: false });

    expect(
      await screen.findByText("No table remappings yet"),
    ).toBeInTheDocument();
  });

  it("shows an error when the remappings do not load", async () => {
    setup({ hasError: true });

    expect(await screen.findByText("An error occurred")).toBeInTheDocument();
  });

  it("is not found for a user who is not an admin", async () => {
    setup({ isAdmin: false });

    expect(
      await screen.findByText("We're a little lost..."),
    ).toBeInTheDocument();
  });

  it("deletes a remapping after a confirmation", async () => {
    setup({ remappings: [ORDERS_REMAPPING] });
    const row = await findRow("public.orders");

    await userEvent.click(
      within(row).getByRole("button", { name: "Table remapping options" }),
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /Delete/ }),
    );
    const modal = await screen.findByRole("dialog");
    expect(
      within(modal).getByText(
        "Without it, queries read public.orders. This doesn’t delete staging.orders_copy.",
      ),
    ).toBeInTheDocument();
    await userEvent.click(
      within(modal).getByRole("button", { name: "Delete remapping" }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(
      fetchMock.callHistory.called("path:/api/ee/transform-table-remapping/1", {
        method: "DELETE",
      }),
    ).toBe(true);
  });
});
