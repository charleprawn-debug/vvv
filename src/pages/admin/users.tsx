import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownLeft, ArrowDownUp, ArrowUpRight, Ban, Check, ChevronLeft, ChevronRight,
  CircleDollarSign, Clock3, Eye, Loader2, Search, ShieldCheck, UserRound, Users, Wallet,
} from "lucide-react";
import {
  getListUsersQueryKey, useAdjustUserBalance, useListAllTransactions,
  useListAllWithdrawals, useListUsers, useUpdateUser,
} from "@workspace/api-client-react";
import type { UserWithBalance } from "@workspace/api-client-react";
import { AdminLayout as Layout } from "@/components/admin-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const pageSize = 10;
const logPageSize = 8;
const amount = (value: string | number | null | undefined) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parsed) : "0.00";
};
const dateTime = (value?: string | null) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedUser, setSelectedUser] = useState<UserWithBalance | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearch(searchDraft.trim()); setPage(1); }, 250);
    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  const params = { page, limit: pageSize, search, ...(status === "all" ? {} : { status: status as "active" | "disabled" | "unverified" }) };
  const { data, isLoading, isError } = useListUsers(params);
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));
  const totalBalance = data?.users.reduce((sum, user) => sum + Number(user.balance || 0), 0) ?? 0;
  const totalEarned = data?.users.reduce((sum, user) => sum + Number(user.totalEarned || 0), 0) ?? 0;

  return (
    <Layout>
      <div className="mx-auto max-w-[1500px] space-y-5">
        <section className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700"><ShieldCheck className="h-4 w-4" /> Administration</div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Users & account activity</h1>
            <p className="mt-1 text-sm text-slate-500">Search user profiles, review every ledger entry, inspect withdrawals, and manage account access.</p>
          </div>
          <div className="rounded-xl border bg-slate-50 px-4 py-3 text-sm">
            <span className="block text-xs font-semibold text-slate-500">Matched accounts</span>
            <span className="text-xl font-extrabold text-slate-900">{data?.total?.toLocaleString() ?? "—"}</span>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          <SummaryCard icon={UserRound} label="Users in current page" value={data?.users.length.toLocaleString() ?? "—"} />
          <SummaryCard icon={Wallet} label="Page wallet balance" value={`${amount(totalBalance)} USDT`} />
          <SummaryCard icon={CircleDollarSign} label="Page lifetime earned" value={`${amount(totalEarned)} USDT`} />
        </section>

        <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
          <div className="flex flex-col gap-3 border-b bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 className="font-extrabold text-slate-900">Account directory</h2>
              <p className="mt-1 text-xs text-slate-500">Select activity to review earnings, balance changes, and payout history.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative sm:w-72"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search username or email" className="h-10 rounded-xl pl-9" /></div>
              <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
                <SelectTrigger className="h-10 w-full rounded-xl sm:w-40"><SelectValue placeholder="All statuses" /></SelectTrigger>
                <SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="disabled">Blocked</SelectItem><SelectItem value="unverified">Unverified</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="min-w-[210px]">Account</TableHead>
                    <TableHead>Wallet</TableHead>
                    <TableHead>Lifetime earned</TableHead>
                    <TableHead>Withdrawn</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && Array.from({ length: 5 }, (_, index) => <TableRow key={index}><TableCell colSpan={7}><Skeleton className="h-9 w-full" /></TableCell></TableRow>)}
                  {isError && <TableRow><TableCell colSpan={7} className="py-12 text-center text-sm text-rose-600">Unable to load users. Please refresh and try again.</TableCell></TableRow>}
                  {!isLoading && !isError && data?.users.map((user) => <UserRow key={user.id} user={user} onActivity={() => setSelectedUser(user)} />)}
                  {!isLoading && !isError && data?.users.length === 0 && <TableRow><TableCell colSpan={7} className="py-14 text-center"><div className="mx-auto flex max-w-xs flex-col items-center gap-2 text-slate-500"><Search className="h-6 w-6 text-slate-300" /><b className="text-slate-700">No accounts found</b><span className="text-xs">Try another search phrase or status filter.</span></div></TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-col gap-3 border-t bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-xs text-slate-500">{data?.total ? `Showing ${((page - 1) * pageSize) + 1}–${Math.min(page * pageSize, data.total)} of ${data.total.toLocaleString()} users` : "No results"}</p>
              <div className="flex items-center gap-2">
                <span className="mr-1 text-xs text-slate-500">Page {page} of {totalPages}</span>
                <Button variant="outline" size="sm" className="h-8 rounded-lg" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1 || isLoading}><ChevronLeft className="mr-1 h-4 w-4" /> Previous</Button>
                <Button variant="outline" size="sm" className="h-8 rounded-lg" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages || isLoading}>Next <ChevronRight className="ml-1 h-4 w-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <UserActivityDialog user={selectedUser} onOpenChange={(open) => { if (!open) setSelectedUser(null); }} />
    </Layout>
  );
}

function SummaryCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return <Card className="rounded-2xl border-slate-200/80 shadow-sm"><CardContent className="flex items-center gap-3 p-4"><span className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><Icon className="h-5 w-5" /></span><div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 truncate text-lg font-extrabold text-slate-900">{value}</p></div></CardContent></Card>;
}

function UserRow({ user, onActivity }: { user: UserWithBalance; onActivity: () => void }) {
  return (
    <TableRow className="hover:bg-slate-50/70">
      <TableCell>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-sm font-extrabold text-blue-700">{user.username.slice(0, 1).toUpperCase()}</span>
          <span className="min-w-0"><b className="block truncate text-sm text-slate-900">{user.username}</b><span className="block max-w-[210px] truncate text-xs text-slate-500">{user.email}</span>{user.isAdmin && <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase text-violet-700"><ShieldCheck className="h-3 w-3" /> {user.isSuperAdmin ? "Super admin" : "Admin"}</span>}</span>
        </div>
      </TableCell>
      <TableCell className="whitespace-nowrap font-bold tabular-nums text-slate-900">{amount(user.balance)} <span className="text-[10px] font-semibold text-slate-400">USDT</span></TableCell>
      <TableCell className="whitespace-nowrap font-semibold tabular-nums text-emerald-700">{amount(user.totalEarned)} <span className="text-[10px] text-slate-400">USDT</span></TableCell>
      <TableCell className="whitespace-nowrap font-semibold tabular-nums text-slate-700">{amount(user.totalWithdrawn)} <span className="text-[10px] text-slate-400">USDT</span></TableCell>
      <TableCell><StatusBadge status={user.status} /></TableCell>
      <TableCell className="whitespace-nowrap text-xs text-slate-500">{dateTime(user.createdAt)}</TableCell>
      <TableCell><div className="flex justify-end gap-1.5"><Button variant="outline" size="sm" className="h-8 rounded-lg gap-1.5" onClick={onActivity}><Eye className="h-3.5 w-3.5" /> Activity</Button><UserActions user={user} /></div></TableCell>
    </TableRow>
  );
}

function StatusBadge({ status }: { status: string }) {
  const classes = status === "active" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : status === "disabled" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-amber-200 bg-amber-50 text-amber-700";
  const label = status === "disabled" ? "Blocked" : status.charAt(0).toUpperCase() + status.slice(1);
  return <Badge variant="outline" className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${classes}`}>{label}</Badge>;
}

function UserActions({ user }: { user: UserWithBalance }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const adjustBalance = useAdjustUserBalance();
  const updateUser = useUpdateUser();
  const [balanceOpen, setBalanceOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [reason, setReason] = useState("");
  const isBlocking = user.status !== "disabled";

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
    void queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
  };
  const submitAdjustment = () => {
    if (!amountInput || !reason.trim()) { toast({ variant: "destructive", title: "Amount and reason are required" }); return; }
    adjustBalance.mutate({ userId: user.id, data: { amount: amountInput, reason: reason.trim() } }, {
      onSuccess: () => { toast({ title: "Balance adjustment recorded", description: "The adjustment has been added to the user's transaction ledger." }); setBalanceOpen(false); setAmountInput(""); setReason(""); invalidate(); },
      onError: (error: any) => toast({ variant: "destructive", title: "Adjustment failed", description: error?.data?.error ?? error?.message ?? "Try again." }),
    });
  };
  const toggleStatus = () => {
    updateUser.mutate({ userId: user.id, data: { status: isBlocking ? "disabled" : "active" } }, {
      onSuccess: () => { toast({ title: isBlocking ? "Account blocked" : "Account re-enabled", description: `${user.username}'s account status was updated.` }); setConfirmOpen(false); invalidate(); },
      onError: (error: any) => { setConfirmOpen(false); toast({ variant: "destructive", title: "Status update failed", description: error?.data?.error ?? error?.message ?? "Try again." }); },
    });
  };

  return <>
    <Dialog open={balanceOpen} onOpenChange={setBalanceOpen}>
      <Button variant="outline" size="icon" title="Adjust wallet balance" className="h-8 w-8 rounded-lg" onClick={() => setBalanceOpen(true)}><CircleDollarSign className="h-4 w-4" /></Button>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader><DialogTitle>Adjust {user.username}'s wallet</DialogTitle><DialogDescription>Every change is recorded in the permanent transaction ledger with the reason below.</DialogDescription></DialogHeader>
        <div className="space-y-3 pt-2"><div className="rounded-xl bg-slate-50 p-3 text-sm">Current balance <b className="float-right">{amount(user.balance)} USDT</b></div><Input autoFocus type="number" step="0.00000001" placeholder="Amount (use a minus sign to subtract)" value={amountInput} onChange={(event) => setAmountInput(event.target.value)} /><Input placeholder="Reason — required for the audit trail" value={reason} onChange={(event) => setReason(event.target.value)} /><Button className="w-full rounded-xl" disabled={adjustBalance.isPending} onClick={submitAdjustment}>{adjustBalance.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Record balance adjustment"}</Button></div>
      </DialogContent>
    </Dialog>
    <Button variant="outline" size="icon" title={isBlocking ? "Block account" : "Re-enable account"} className={`h-8 w-8 rounded-lg ${isBlocking ? "text-rose-600 hover:bg-rose-50" : "text-emerald-700 hover:bg-emerald-50"}`} disabled={user.isAdmin || updateUser.isPending} onClick={() => setConfirmOpen(true)}><Ban className="h-4 w-4" /></Button>
    {user.isAdmin && <span className="sr-only">Remove admin access before blocking this account</span>}
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader><AlertDialogTitle>{isBlocking ? "Block this account?" : "Re-enable this account?"}</AlertDialogTitle><AlertDialogDescription>{isBlocking ? `Blocking ${user.username} prevents future sign-ins and authenticated requests. Existing balances, transactions, and withdrawal history are retained.` : `This restores sign-in access for ${user.username}.`}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className={isBlocking ? "bg-rose-600 hover:bg-rose-700" : ""} onClick={(event) => { event.preventDefault(); toggleStatus(); }}>{isBlocking ? "Block account" : "Re-enable"}</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}

function UserActivityDialog({ user, onOpenChange }: { user: UserWithBalance | null; onOpenChange: (open: boolean) => void }) {
  const [transactionPage, setTransactionPage] = useState(1);
  const [withdrawalPage, setWithdrawalPage] = useState(1);
  const userId = user?.id ?? 0;
  const transactionQuery = useListAllTransactions({ userId, page: transactionPage, limit: logPageSize }, { query: { enabled: Boolean(userId) } });
  const withdrawalQuery = useListAllWithdrawals({ userId, page: withdrawalPage, limit: logPageSize }, { query: { enabled: Boolean(userId) } });
  const transactions = transactionQuery.data?.transactions ?? [];
  const withdrawals = withdrawalQuery.data?.withdrawals ?? [];

  useEffect(() => { setTransactionPage(1); setWithdrawalPage(1); }, [userId]);

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl p-0 sm:max-w-4xl">
        {user && <>
          <div className="border-b bg-gradient-to-br from-slate-50 to-blue-50/60 p-5 sm:p-6">
            <DialogHeader><DialogTitle className="flex items-center gap-3 text-xl"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-blue-700 shadow-sm">{user.username.slice(0, 1).toUpperCase()}</span><span>{user.username}<small className="mt-1 block text-sm font-normal text-slate-500">{user.email} · Account #{user.id}</small></span></DialogTitle><DialogDescription className="sr-only">Full account profile, earnings, balance history, and withdrawal activity.</DialogDescription></DialogHeader>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Metric label="Current wallet" value={`${amount(user.balance)} USDT`} icon={Wallet} />
              <Metric label="Lifetime earned" value={`${amount(user.totalEarned)} USDT`} icon={ArrowDownLeft} />
              <Metric label="Lifetime withdrawn" value={`${amount(user.totalWithdrawn)} USDT`} icon={ArrowUpRight} />
              <div className="rounded-xl border bg-white/80 p-3"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Account status</span><div className="mt-1.5"><StatusBadge status={user.status} /></div></div>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <Tabs defaultValue="transactions">
              <TabsList className="mb-4 h-10 w-full justify-start rounded-xl bg-slate-100 sm:w-auto">
                <TabsTrigger value="transactions" className="gap-2 rounded-lg"><ArrowDownUp className="h-4 w-4" /> Ledger transactions</TabsTrigger>
                <TabsTrigger value="withdrawals" className="gap-2 rounded-lg"><Wallet className="h-4 w-4" /> Withdrawal requests</TabsTrigger>
              </TabsList>
              <TabsContent value="transactions" className="mt-0">
                <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Complete transaction ledger</h3><p className="text-xs text-slate-500">Source, operation, status, and balance before/after each entry.</p></div><span className="text-xs text-slate-500">{transactionQuery.data?.total ?? 0} total</span></div>
                <div className="overflow-x-auto rounded-xl border">
                  <Table><TableHeader className="bg-slate-50"><TableRow><TableHead>Date</TableHead><TableHead>Type / source</TableHead><TableHead>Operation details</TableHead><TableHead>Amount</TableHead><TableHead>Balance after</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {transactionQuery.isLoading && <TableRow><TableCell colSpan={6} className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-blue-600" /></TableCell></TableRow>}
                      {transactionQuery.isError && <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-rose-600">Could not load transactions.</TableCell></TableRow>}
                      {!transactionQuery.isLoading && transactions.map((entry) => <TableRow key={entry.id}>
                        <TableCell className="min-w-[145px] whitespace-nowrap text-xs text-slate-500">{dateTime(entry.createdAt)}</TableCell>
                        <TableCell><span className="font-bold capitalize text-slate-800">{entry.type}</span><span className="mt-0.5 block text-[10px] text-slate-400">Ledger #{entry.id}</span></TableCell>
                        <TableCell className="min-w-[210px] max-w-[290px] text-xs text-slate-600"><span className="line-clamp-2" title={entry.description}>{entry.description}</span><span className="mt-1 block text-[10px] text-slate-400">Before: {amount(entry.balanceBefore)} USDT</span></TableCell>
                        <TableCell className={`whitespace-nowrap font-bold tabular-nums ${Number(entry.amount) >= 0 ? "text-emerald-700" : "text-rose-700"}`}><span>{Number(entry.amount) > 0 ? "+" : ""}{amount(entry.amount)} USDT</span>{entry.grossAmount != null && entry.rewardSharePercent != null && <span className="mt-1 block text-[10px] font-medium text-slate-500">Gross {amount(entry.grossAmount)} · User share {Number(entry.rewardSharePercent).toFixed(2)}%</span>}</TableCell>
                        <TableCell className="whitespace-nowrap text-xs font-semibold tabular-nums text-slate-700">{amount(entry.balanceAfter)} USDT</TableCell>
                        <TableCell><Badge variant="outline" className="capitalize">{entry.status}</Badge></TableCell>
                      </TableRow>)}
                      {!transactionQuery.isLoading && !transactionQuery.isError && transactions.length === 0 && <TableRow><TableCell colSpan={6} className="py-12 text-center text-sm text-slate-500">No transactions have been recorded.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
                <LogPagination page={transactionPage} total={transactionQuery.data?.total ?? 0} onPage={setTransactionPage} />
              </TabsContent>
              <TabsContent value="withdrawals" className="mt-0">
                <div className="mb-3 flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Withdrawal requests & decisions</h3><p className="text-xs text-slate-500">Payout method, destination, current status, administrator notes, and reference.</p></div><span className="text-xs text-slate-500">{withdrawalQuery.data?.total ?? 0} total</span></div>
                <div className="overflow-x-auto rounded-xl border">
                  <Table><TableHeader className="bg-slate-50"><TableRow><TableHead>Requested</TableHead><TableHead>Amount / network</TableHead><TableHead>Destination</TableHead><TableHead>Status & review</TableHead><TableHead>Reference</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {withdrawalQuery.isLoading && <TableRow><TableCell colSpan={5} className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-blue-600" /></TableCell></TableRow>}
                      {withdrawalQuery.isError && <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-rose-600">Could not load withdrawal requests.</TableCell></TableRow>}
                      {!withdrawalQuery.isLoading && withdrawals.map((item) => <TableRow key={item.id}>
                        <TableCell className="min-w-[145px] whitespace-nowrap text-xs text-slate-500">{dateTime(item.createdAt)}<span className="mt-0.5 block text-[10px]">Request #{item.id}</span></TableCell>
                        <TableCell className="whitespace-nowrap"><b className="block text-sm">{amount(item.amount)} USDT</b><span className="text-[10px] text-slate-500">{item.network.replaceAll("_", " ")}</span></TableCell>
                        <TableCell className="max-w-[190px] text-xs text-slate-600"><span className="block truncate" title={item.walletAddress}>{item.walletAddress}</span><span className="mt-1 block text-[10px] text-slate-400">Updated {dateTime(item.updatedAt)}</span></TableCell>
                        <TableCell><Badge variant="outline" className="capitalize">{item.status}</Badge>{item.adminNote && <p className="mt-1 max-w-[180px] text-[10px] text-slate-500">Note: {item.adminNote}</p>}</TableCell>
                        <TableCell className="max-w-[170px] text-[10px] text-slate-500"><span className="block truncate" title={item.txHash ?? ""}>{item.txHash || "—"}</span></TableCell>
                      </TableRow>)}
                      {!withdrawalQuery.isLoading && !withdrawalQuery.isError && withdrawals.length === 0 && <TableRow><TableCell colSpan={5} className="py-12 text-center text-sm text-slate-500">No withdrawal requests have been recorded.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
                <LogPagination page={withdrawalPage} total={withdrawalQuery.data?.total ?? 0} onPage={setWithdrawalPage} />
              </TabsContent>
            </Tabs>
          </div>
        </>}
      </DialogContent>
    </Dialog>
  );
}

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Wallet }) {
  return <div className="rounded-xl border bg-white/80 p-3"><span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500"><Icon className="h-3.5 w-3.5" /> {label}</span><b className="mt-1.5 block truncate text-sm text-slate-900">{value}</b></div>;
}

function LogPagination({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / logPageSize));
  return <div className="mt-3 flex items-center justify-between"><span className="text-xs text-slate-500">Page {page} of {pages} · {total} records</span><div className="flex gap-2"><Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1}><ChevronLeft className="mr-1 h-4 w-4" /> Previous</Button><Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => onPage(Math.min(pages, page + 1))} disabled={page >= pages}>Next <ChevronRight className="ml-1 h-4 w-4" /></Button></div></div>;
}
