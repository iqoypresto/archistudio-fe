// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { MemberContent } from "../components/MemberContent";

interface PageData {
  data: UserListItem[];
  meta: { page: number; pageSize: number; totalItems: number; totalPages: number };
  summary?: { total: number; active: number; inactive: number; byRole: Record<string, number> };
}
interface QueryState {
  data?: PageData;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  isPlaceholderData: boolean;
  refetch: () => void;
}
interface TableMockProps {
  users: UserListItem[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (user: UserListItem) => void;
  onResetPassword: (user: UserListItem) => void;
  onToggleStatus: (user: UserListItem) => void;
}

const mocks = vi.hoisted(() => ({
  actor: null as unknown,
  query: null as unknown,
  lastFilters: null as unknown,
  createMutation: { mutate: vi.fn(), isPending: false },
  updateMutation: { mutate: vi.fn(), isPending: false },
  resetMutation: { mutate: vi.fn(), isPending: false },
  toggleMutation: { mutate: vi.fn(), isPending: false },
  createSuccess: null as null | (() => void),
  updateSuccess: null as null | (() => void),
  resetSuccess: null as null | (() => void),
  toggleSuccess: null as null | (() => void),
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: unknown }) => unknown) => selector({ user: mocks.actor }),
}));
vi.mock("@/workspaces/office/features/members/hooks/user.hooks", () => ({
  useUsersQuery: (filters: unknown) => { mocks.lastFilters = filters; return mocks.query; },
  useCreateUserMutation: (onSuccess: () => void) => { mocks.createSuccess = onSuccess; return mocks.createMutation; },
  useUpdateUserMutation: (onSuccess: () => void) => { mocks.updateSuccess = onSuccess; return mocks.updateMutation; },
  useResetPasswordMutation: (onSuccess: () => void) => { mocks.resetSuccess = onSuccess; return mocks.resetMutation; },
  useToggleUserStatusMutation: (onSuccess: () => void) => { mocks.toggleSuccess = onSuccess; return mocks.toggleMutation; },
}));
vi.mock("@/shared/components/ui/AsyncStateView", () => ({
  AsyncStateView: ({ isLoading, isError, data, onRetry, emptyTitle, isEmpty, children }: {
    isLoading: boolean; isError: boolean; data?: PageData; onRetry: () => void; emptyTitle: string;
    isEmpty: (value: PageData) => boolean; children: (value: PageData) => ReactNode;
  }) => {
    if (isLoading) return <p>Loading members</p>;
    if (isError) return <button type="button" onClick={onRetry}>Retry members</button>;
    if (!data) return <p>No member response</p>;
    if (isEmpty(data)) return <p>{emptyTitle}</p>;
    return children(data);
  },
}));
vi.mock("@/shared/components/ui/UnderlineTabsNav", () => ({
  UnderlineTabsBar: ({ activeValue, items, onChange, rightSlot }: {
    activeValue: string; items: Array<{ value: string; label: string; count?: number }>; onChange: (value: string) => void; rightSlot?: string;
  }) => <div><span>{rightSlot}</span>{items.map((item) => <button key={item.value} type="button" aria-pressed={activeValue === item.value} onClick={() => onChange(item.value)}>{item.label}:{item.count ?? "-"}</button>)}</div>,
}));
vi.mock("../components/MemberFilters", () => ({
  MemberFilters: ({ onFilterChange, onReset }: { onFilterChange: (value: { search: string; page: number }) => void; onReset: () => void }) => <div>
    <button type="button" onClick={() => onFilterChange({ search: "Ayu", page: 1 })}>Filter Ayu</button>
    <button type="button" onClick={onReset}>Reset filters</button>
  </div>,
}));
vi.mock("../components/MemberTable", () => ({
  MemberTable: ({ users, onPageChange, onPageSizeChange, onEdit, onResetPassword, onToggleStatus }: TableMockProps) => <div>
    <span>Rows:{users.length}</span>
    <button type="button" onClick={() => onPageChange(3)}>Page 3</button>
    <button type="button" onClick={() => onPageSizeChange(25)}>Page size 25</button>
    <button type="button" onClick={() => onEdit(users[0]!)}>Edit member</button>
    <button type="button" onClick={() => onResetPassword(users[0]!)}>Reset member password</button>
    <button type="button" onClick={() => onToggleStatus(users[0]!)}>Toggle member</button>
  </div>,
}));
vi.mock("../components/MemberFormModal", () => ({
  MemberFormModal: ({ isOpen, userToEdit, onClose, onSubmitCreate, onSubmitUpdate }: {
    isOpen: boolean; userToEdit: UserListItem | null; onClose: () => void; onSubmitCreate: (value: { name: string }) => void; onSubmitUpdate: (id: string, value: { name: string }) => void;
  }) => isOpen ? <div><span>{userToEdit?.id ?? "New member"}</span><button type="button" onClick={() => onSubmitCreate({ name: "Ayu" })}>Submit create</button><button type="button" onClick={() => onSubmitUpdate(userToEdit?.id ?? "member-1", { name: "Ayu Updated" })}>Submit update</button><button type="button" onClick={onClose}>Close form</button></div> : null,
}));
vi.mock("../components/ResetPasswordModal", () => ({
  ResetPasswordModal: ({ isOpen, targetUser, onClose, onSubmit }: { isOpen: boolean; targetUser: UserListItem | null; onClose: () => void; onSubmit: (id: string, password: string) => void }) => isOpen ? <div><span>{targetUser?.id}</span><button type="button" onClick={() => onSubmit(targetUser?.id ?? "", "Temp1234")}>Submit reset</button><button type="button" onClick={onClose}>Close reset</button></div> : null,
}));
vi.mock("../components/ConfirmToggleStatusDialog", () => ({
  ConfirmToggleStatusDialog: ({ isOpen, targetUser, onClose, onConfirm }: { isOpen: boolean; targetUser: UserListItem | null; onClose: () => void; onConfirm: (id: string, active: boolean) => void }) => isOpen ? <div><span>{targetUser?.id}</span><button type="button" onClick={() => onConfirm(targetUser?.id ?? "", !targetUser?.isActive)}>Confirm toggle</button><button type="button" onClick={onClose}>Close toggle</button></div> : null,
}));

const member = {
  id: "member-1", name: "Ayu Putri", username: "ayu", phone: "0812", role: "SUPERVISOR", jobTitle: "Supervisor", isActive: true,
  createdAt: "2026-01-01", updatedAt: "2026-01-01",
} as UserListItem;
const data: PageData = { data: [member], meta: { page: 2, pageSize: 10, totalItems: 4, totalPages: 2 } };

function queryState(overrides: Partial<QueryState> = {}): QueryState {
  return { data, isLoading: false, isError: false, error: null, isPlaceholderData: false, refetch: vi.fn(), ...overrides };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.actor = { id: "owner-1", role: "OWNER" };
  mocks.query = queryState();
  mocks.lastFilters = null;
  mocks.createSuccess = null;
  mocks.updateSuccess = null;
  mocks.resetSuccess = null;
  mocks.toggleSuccess = null;
});

describe("MemberContent", () => {
  it("hides member management from non-admin office users and retries failures", () => {
    mocks.actor = { id: "supervisor-1", role: "SUPERVISOR" };
    const retry = vi.fn();
    mocks.query = queryState({ data: undefined, isError: true, refetch: retry });
    render(<MemberContent />);
    expect(screen.queryByRole("button", { name: "Tambah Anggota" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry members" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("shows empty state and summary counts when the server returns no members", () => {
    mocks.query = queryState({ data: { ...data, data: [], summary: { total: 0, active: 0, inactive: 0, byRole: { OWNER: 0, ADMIN: 0, SITE_MANAGER: 0, SUPERVISOR: 0 } } } });
    render(<MemberContent />);
    expect(screen.getByText("Belum ada anggota")).toBeInTheDocument();
    expect(screen.getByText("0 aktif · 0 nonaktif")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semua:0" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters roles and search, resets filters, and forwards page changes", () => {
    render(<MemberContent />);
    expect(screen.getByText("1 aktif · 0 nonaktif (halaman ini)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Admin:-" }));
    expect(mocks.lastFilters).toMatchObject({ role: "ADMIN", page: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Filter Ayu" }));
    expect(mocks.lastFilters).toMatchObject({ search: "Ayu", page: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(mocks.lastFilters).toMatchObject({ page: 3 });
    fireEvent.click(screen.getByRole("button", { name: "Page size 25" }));
    expect(mocks.lastFilters).toMatchObject({ page: 1, pageSize: 25 });
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(mocks.lastFilters).toEqual({ page: 1, pageSize: 10, sortBy: "name", sortOrder: "asc" });
  });

  it("opens create, edit, reset-password and toggle flows and runs their mutation callbacks", () => {
    render(<MemberContent />);
    fireEvent.click(screen.getByRole("button", { name: "Tambah Anggota" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit create" }));
    expect(mocks.createMutation.mutate).toHaveBeenCalledWith({ name: "Ayu" });
    mocks.createSuccess?.();
    fireEvent.click(screen.getByRole("button", { name: "Edit member" }));
    expect(screen.getByText("member-1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Submit update" }));
    expect(mocks.updateMutation.mutate).toHaveBeenCalledWith({ id: "member-1", payload: { name: "Ayu Updated" } });
    mocks.updateSuccess?.();
    fireEvent.click(screen.getByRole("button", { name: "Reset member password" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit reset" }));
    expect(mocks.resetMutation.mutate).toHaveBeenCalledWith({ id: "member-1", payload: { newPassword: "Temp1234" } });
    mocks.resetSuccess?.();
    fireEvent.click(screen.getByRole("button", { name: "Toggle member" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm toggle" }));
    expect(mocks.toggleMutation.mutate).toHaveBeenCalledWith({ id: "member-1", payload: { isActive: false } });
    act(() => { mocks.toggleSuccess?.(); });
  });

  it("moves back one page when toggling the only row on a later page", () => {
    render(<MemberContent />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle member" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm toggle" }));
    act(() => { mocks.toggleSuccess?.(); });
    expect(mocks.lastFilters).toMatchObject({ page: 2 });
  });

  it("clears the role filter on the all tab and keeps the page when multiple rows remain", () => {
    mocks.query = queryState({ data: { ...data, data: [member, { ...member, id: "member-2", name: "Budi" }] } });
    render(<MemberContent />);
    fireEvent.click(screen.getByRole("button", { name: "Admin:-" }));
    fireEvent.click(screen.getByRole("button", { name: "Semua:-" }));
    expect(mocks.lastFilters).toMatchObject({ page: 1 });
    expect(mocks.lastFilters).toHaveProperty("role", undefined);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle member" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm toggle" }));
    act(() => { mocks.toggleSuccess?.(); });
    expect(mocks.lastFilters).toMatchObject({ page: 3 });
  });
});
