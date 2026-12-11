"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  confirmAccountEmail,
  deletePlatformAccount,
  resendAccountVerification,
  resetAccountPassword,
  updateAccountAccess,
  type AdminActionState,
} from "@/features/admin/actions";
import type { AccountDetail } from "@/features/admin/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const initialState: AdminActionState = {};

function useAdminToast(state: AdminActionState) {
  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      if (state.tempPassword) {
        toast.message(`Senha temporária: ${state.tempPassword}`, {
          duration: 20000,
        });
      }
    }
    if (state.error) toast.error(state.error);
  }, [state]);
}

export function AccountTools({ account }: { account: AccountDetail }) {
  const [accessState, accessAction, accessPending] = useActionState(
    updateAccountAccess,
    initialState,
  );
  const [resetState, resetAction, resetPending] = useActionState(
    resetAccountPassword,
    initialState,
  );
  const [confirmState, confirmAction, confirmPending] = useActionState(
    confirmAccountEmail,
    initialState,
  );
  const [resendState, resendAction, resendPending] = useActionState(
    resendAccountVerification,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deletePlatformAccount,
    initialState,
  );

  useAdminToast(accessState);
  useAdminToast(resetState);
  useAdminToast(confirmState);
  useAdminToast(resendState);
  useAdminToast(deleteState);

  if (account.role === "admin") {
    return (
      <Card>
        <CardTitle>Conta admin</CardTitle>
        <CardDescription>
          Operações destrutivas ficam bloqueadas nesta conta.
        </CardDescription>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div>
          <CardTitle>Liberação de uso</CardTitle>
          <CardDescription>Altera o status de acesso ao painel.</CardDescription>
        </div>
        <form action={accessAction} className="space-y-3">
          <input type="hidden" name="userId" value={account.id} />
          <Input
            name="accessNote"
            label="Observação"
            defaultValue={account.accessNote ?? ""}
            placeholder="Motivo da liberação ou bloqueio"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              name="accessStatus"
              value="active"
              size="sm"
              loading={accessPending}
            >
              Liberar
            </Button>
            <Button
              type="submit"
              name="accessStatus"
              value="pending"
              size="sm"
              variant="secondary"
              loading={accessPending}
            >
              Pendente
            </Button>
            <Button
              type="submit"
              name="accessStatus"
              value="blocked"
              size="sm"
              variant="danger"
              loading={accessPending}
            >
              Bloquear
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-3">
        <div>
          <CardTitle>Acesso e segurança</CardTitle>
          <CardDescription>
            Verificação de e-mail e senha temporária.
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={confirmAction}>
            <input type="hidden" name="userId" value={account.id} />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              loading={confirmPending}
              disabled={account.emailConfirmed}
            >
              Marcar e-mail verificado
            </Button>
          </form>
          <form action={resendAction}>
            <input type="hidden" name="userId" value={account.id} />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              loading={resendPending}
              disabled={account.emailConfirmed}
            >
              Reenviar verificação
            </Button>
          </form>
          <form action={resetAction}>
            <input type="hidden" name="userId" value={account.id} />
            <Button type="submit" size="sm" variant="secondary" loading={resetPending}>
              Gerar senha temporária
            </Button>
          </form>
        </div>
      </Card>

      <Card className="space-y-3">
        <div>
          <CardTitle>Zona de risco</CardTitle>
          <CardDescription>
            Remove a conta e os dados vinculados no Auth (cascata no banco).
          </CardDescription>
        </div>
        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (
              !window.confirm(
                `Excluir definitivamente ${account.email}? Essa ação não tem volta.`,
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="userId" value={account.id} />
          <Button type="submit" variant="danger" loading={deletePending}>
            Excluir conta
          </Button>
        </form>
      </Card>
    </div>
  );
}
