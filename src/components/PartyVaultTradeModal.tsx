import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Backpack,
  Coins,
  Handshake,
  PackagePlus,
  Send,
  Vault,
  X,
} from 'lucide-react';
import {
  LiveLobbyCharacter,
  PartyTradeOfferDoc,
  PartyVaultConfigDoc,
  PartyVaultItemDoc,
  acceptTradeOffer,
  adjustVaultGoldAsGm,
  createTradeOffer,
  declineOrCancelTradeOffer,
  depositVaultGold,
  depositVaultItem,
  takeVaultItem,
  withdrawVaultGold,
} from '../services/partyService';
import { InventoryItem } from '../types/character';
import { soundEngine } from '../utils/soundEngine';

interface PartyVaultTradeModalProps {
  open: boolean;
  partyId: string | null;
  partyName: string;
  currentUid: string | null;
  currentDisplayName: string;
  isGlobalAdmin: boolean;
  lobbyCharacters: LiveLobbyCharacter[];
  localInventoryItems: InventoryItem[];
  vaultConfig: PartyVaultConfigDoc;
  vaultItems: PartyVaultItemDoc[];
  tradeOffers: PartyTradeOfferDoc[];
  accentColor?: string;
  onClose: () => void;
  onNotify?: (msg: string) => void;
  onReceiveLocalItem?: (item: { name: string; quantity: number; weight: number; description: string }) => void;
  onRemoveLocalItemQty?: (itemName: string, qty: number) => void;
  onEconomyActivity?: (info: { kind: 'vault' | 'trade'; title: string; detail: string }) => void;
}

export function PartyVaultTradeModal({
  open,
  partyId,
  partyName,
  currentUid,
  currentDisplayName,
  isGlobalAdmin,
  lobbyCharacters,
  localInventoryItems,
  vaultConfig,
  vaultItems,
  tradeOffers,
  accentColor = '#f59e0b',
  onClose,
  onNotify,
  onReceiveLocalItem,
  onRemoveLocalItemQty,
  onEconomyActivity,
}: PartyVaultTradeModalProps) {
  const [tab, setTab] = useState<'vault' | 'trade'>('vault');
  const [goldAmountDraft, setGoldAmountDraft] = useState('10');
  const [gmGoldDraft, setGmGoldDraft] = useState('');
  const [itemNameDraft, setItemNameDraft] = useState('');
  const [itemQtyDraft, setItemQtyDraft] = useState('1');
  const [itemDescDraft, setItemDescDraft] = useState('');
  const [busy, setBusy] = useState(false);

  // Trade composer
  const [targetCharId, setTargetCharId] = useState('');
  const [tradeMoneyDraft, setTradeMoneyDraft] = useState('0');
  const [tradeItemNameDraft, setTradeItemNameDraft] = useState('');
  const [tradeItemQtyDraft, setTradeItemQtyDraft] = useState('1');
  const [tradeItemDescDraft, setTradeItemDescDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    setGmGoldDraft(String(vaultConfig.goldBalance ?? 0));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, vaultConfig.goldBalance, onClose]);

  const myCharacter = useMemo(
    () =>
      lobbyCharacters.find(
        (c) => Boolean(currentUid) && c.assignedPlayerId === currentUid,
      ) || null,
    [lobbyCharacters, currentUid],
  );

  const tradeRecipients = useMemo(
    () =>
      lobbyCharacters.filter(
        (c) =>
          Boolean(c.assignedPlayerId) &&
          c.assignedPlayerId !== currentUid &&
          c.id !== myCharacter?.id,
      ),
    [lobbyCharacters, currentUid, myCharacter],
  );

  useEffect(() => {
    if (!targetCharId && tradeRecipients.length > 0) {
      setTargetCharId(tradeRecipients[0].id);
    }
  }, [targetCharId, tradeRecipients]);

  const incomingPending = useMemo(
    () =>
      tradeOffers.filter(
        (t) => t.status === 'pending' && t.toUid === currentUid,
      ),
    [tradeOffers, currentUid],
  );

  const otherTrades = useMemo(
    () =>
      tradeOffers.filter(
        (t) => !(t.status === 'pending' && t.toUid === currentUid),
      ),
    [tradeOffers, currentUid],
  );

  if (!open) return null;

  const handleDepositGold = async () => {
    if (!partyId || !myCharacter || busy) return;
    setBusy(true);
    try {
      const amount = Math.round(Number(goldAmountDraft) || 0);
      await depositVaultGold(partyId, myCharacter.id, amount, myCharacter.name || currentDisplayName);
      soundEngine.playCue('shield');
      onNotify?.(`Depositado $ ${amount} no Baú do Grupo!`);
      onEconomyActivity?.({
        kind: 'vault',
        title: 'Depósito no Baú do Grupo',
        detail: `${myCharacter.name} guardou $ ${amount} no baú compartilhado.`,
      });
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao depositar ouro.');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdrawGold = async () => {
    if (!partyId || !myCharacter || busy) return;
    setBusy(true);
    try {
      const amount = Math.round(Number(goldAmountDraft) || 0);
      await withdrawVaultGold(partyId, myCharacter.id, amount, myCharacter.name || currentDisplayName);
      soundEngine.playCue('skill_pass');
      onNotify?.(`Retirado $ ${amount} do Baú do Grupo!`);
      onEconomyActivity?.({
        kind: 'vault',
        title: 'Retirada do Baú do Grupo',
        detail: `${myCharacter.name} retirou $ ${amount} do baú compartilhado.`,
      });
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao retirar ouro.');
    } finally {
      setBusy(false);
    }
  };

  const handleGmSetVaultGold = async (e: FormEvent) => {
    e.preventDefault();
    if (!partyId || !isGlobalAdmin || busy) return;
    setBusy(true);
    try {
      const val = Math.max(0, Math.round(Number(gmGoldDraft) || 0));
      await adjustVaultGoldAsGm(partyId, val, currentDisplayName || 'Mestre');
      soundEngine.playCue('notification');
      onNotify?.(`Ouro do Baú ajustado para $ ${val}.`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao ajustar ouro do baú.');
    } finally {
      setBusy(false);
    }
  };

  const handleDepositItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!partyId || busy) return;
    setBusy(true);
    try {
      const qty = Math.max(1, Math.round(Number(itemQtyDraft) || 1));
      await depositVaultItem(partyId, {
        name: itemNameDraft,
        quantity: qty,
        description: itemDescDraft,
        addedByName: myCharacter?.name || currentDisplayName,
      });
      onRemoveLocalItemQty?.(itemNameDraft.trim(), qty);
      onEconomyActivity?.({
        kind: 'vault',
        title: 'Item Guardado no Baú',
        detail: `${myCharacter?.name || currentDisplayName} guardou ${qty}x ${itemNameDraft.trim()}.`,
      });
      setItemNameDraft('');
      setItemQtyDraft('1');
      setItemDescDraft('');
      soundEngine.playCue('shield');
      onNotify?.('Item adicionado ao Baú do Grupo!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao guardar item.');
    } finally {
      setBusy(false);
    }
  };

  const handleTakeVaultItem = async (item: PartyVaultItemDoc) => {
    if (!partyId || busy) return;
    setBusy(true);
    try {
      await takeVaultItem(partyId, item, 1);
      onReceiveLocalItem?.({
        name: item.name,
        quantity: 1,
        weight: item.weight,
        description: item.description,
      });
      soundEngine.playCue('skill_pass');
      onNotify?.(`Você pegou 1x ${item.name} para sua mochila!`);
      onEconomyActivity?.({
        kind: 'vault',
        title: 'Item Retirado do Baú',
        detail: `${myCharacter?.name || currentDisplayName} pegou 1x ${item.name}.`,
      });
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao retirar item.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendTrade = async (e: FormEvent) => {
    e.preventDefault();
    if (!partyId || !myCharacter || !targetCharId || busy) return;
    const recipient = tradeRecipients.find((c) => c.id === targetCharId);
    if (!recipient) return;
    setBusy(true);
    try {
      const offerMoney = Math.max(0, Math.round(Number(tradeMoneyDraft) || 0));
      const cleanItem = tradeItemNameDraft.trim();
      const cleanQty = cleanItem ? Math.max(1, Math.round(Number(tradeItemQtyDraft) || 1)) : 0;
      await createTradeOffer(partyId, {
        fromCharId: myCharacter.id,
        fromName: myCharacter.name,
        toUid: recipient.assignedPlayerId,
        toCharId: recipient.id,
        toName: recipient.name,
        offerMoney,
        itemName: cleanItem,
        itemQty: cleanQty,
        itemDesc: tradeItemDescDraft.trim(),
      });
      setTradeMoneyDraft('0');
      setTradeItemNameDraft('');
      setTradeItemQtyDraft('1');
      setTradeItemDescDraft('');
      soundEngine.playCue('notification');
      onNotify?.(`Proposta de troca enviada para ${recipient.name}!`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao enviar proposta.');
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptTrade = async (offer: PartyTradeOfferDoc) => {
    if (!partyId || busy) return;
    setBusy(true);
    try {
      const accepted = await acceptTradeOffer(partyId, offer.id);
      if (accepted.itemName && accepted.itemQty > 0 && accepted.toUid === currentUid) {
        onReceiveLocalItem?.({
          name: accepted.itemName,
          quantity: accepted.itemQty,
          weight: 0.5,
          description: accepted.itemDesc || `Recebido em troca de ${accepted.fromName}`,
        });
      }
      soundEngine.playCue('levelup');
      onNotify?.(`Troca com ${accepted.fromName} concluída!`);
      onEconomyActivity?.({
        kind: 'trade',
        title: `Troca: ${accepted.fromName} → ${accepted.toName}`,
        detail: [
          accepted.offerMoney > 0 ? `$ ${accepted.offerMoney}` : '',
          accepted.itemName ? `${accepted.itemQty}x ${accepted.itemName}` : '',
        ]
          .filter(Boolean)
          .join(' + '),
      });
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao aceitar troca.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeclineOrCancel = async (offer: PartyTradeOfferDoc, status: 'declined' | 'cancelled') => {
    if (!partyId || busy) return;
    setBusy(true);
    try {
      await declineOrCancelTradeOffer(partyId, offer.id, status);
      onNotify?.(status === 'declined' ? 'Proposta recusada.' : 'Proposta cancelada.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao atualizar proposta.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#101219]/98 border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: `${accentColor}18`,
                borderColor: `${accentColor}50`,
                color: accentColor,
              }}
            >
              {tab === 'vault' ? <Vault size={20} /> : <Handshake size={20} />}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Baú do Grupo & Trocas Diretas
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                {partyName || 'Mesa ativa'}
                {myCharacter ? ` · Seu personagem: ${myCharacter.name} ($ ${myCharacter.money ?? 0})` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 flex flex-wrap gap-2 bg-black/25">
          <button
            type="button"
            onClick={() => setTab('vault')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
              tab === 'vault'
                ? 'text-black border-transparent'
                : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
            }`}
            style={tab === 'vault' ? { backgroundColor: accentColor } : undefined}
          >
            <Vault size={15} />
            Baú do Grupo ($ {vaultConfig.goldBalance})
          </button>
          <button
            type="button"
            onClick={() => setTab('trade')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
              tab === 'trade'
                ? 'text-black border-transparent'
                : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
            }`}
            style={tab === 'trade' ? { backgroundColor: accentColor } : undefined}
          >
            <Handshake size={15} />
            Trocas Diretas {incomingPending.length > 0 ? `(${incomingPending.length} recebida)` : ''}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {!partyId ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/25 px-5 py-12 text-center">
              <Vault size={28} className="mx-auto text-zinc-600 mb-2" />
              <p className="text-sm font-semibold text-zinc-300">
                Entre ou publique uma mesa ao vivo para usar o Baú e Trocas.
              </p>
            </div>
          ) : tab === 'vault' ? (
            <>
              {/* Shared Gold Section */}
              <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/12 to-black/45 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-amber-300/90 uppercase tracking-wider">
                      Reserva Compartilhada do Grupo
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-amber-200 flex items-center gap-2 mt-1">
                      <Coins size={24} className="text-amber-300" />
                      $ {vaultConfig.goldBalance}
                    </div>
                    {vaultConfig.lastActorName && (
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Última movimentação por {vaultConfig.lastActorName}
                      </p>
                    )}
                  </div>

                  {myCharacter && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={99999}
                        value={goldAmountDraft}
                        onChange={(e) => setGoldAmountDraft(e.target.value)}
                        className="w-24 rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-sm text-white font-semibold"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleDepositGold}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-black cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <ArrowUpRight size={14} /> Depositar
                      </button>
                      <button
                        type="button"
                        disabled={busy || vaultConfig.goldBalance <= 0}
                        onClick={handleWithdrawGold}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white cursor-pointer disabled:opacity-45 whitespace-nowrap"
                      >
                        <ArrowDownLeft size={14} /> Retirar
                      </button>
                    </div>
                  )}
                </div>

                {isGlobalAdmin && (
                  <form
                    onSubmit={handleGmSetVaultGold}
                    className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2"
                  >
                    <span className="text-xs text-zinc-400">Ajuste do Mestre:</span>
                    <input
                      type="number"
                      min={0}
                      max={9999999}
                      value={gmGoldDraft}
                      onChange={(e) => setGmGoldDraft(e.target.value)}
                      className="w-28 rounded-xl bg-black/55 border border-white/15 px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[34px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                    >
                      Definir Saldo
                    </button>
                  </form>
                )}
              </div>

              {/* Deposit Item to Vault */}
              <form
                onSubmit={handleDepositItem}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <PackagePlus size={16} style={{ color: accentColor }} />
                  Guardar Item no Baú
                </h3>
                {localInventoryItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-zinc-400 mr-1">Da sua mochila:</span>
                    {localInventoryItems.slice(0, 6).map((inv) => (
                      <button
                        key={inv.id}
                        type="button"
                        onClick={() => {
                          setItemNameDraft(inv.name);
                          setItemQtyDraft('1');
                          setItemDescDraft(inv.description || '');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-zinc-200 cursor-pointer"
                      >
                        {inv.name} ({inv.quantity}x)
                      </button>
                    ))}
                  </div>
                )}
                <div className="grid sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    maxLength={60}
                    value={itemNameDraft}
                    onChange={(e) => setItemNameDraft(e.target.value)}
                    placeholder="Nome do item..."
                    className="sm:col-span-2 rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                    required
                  />
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={itemQtyDraft}
                    onChange={(e) => setItemQtyDraft(e.target.value)}
                    placeholder="Qtd"
                    className="rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[38px] rounded-xl text-xs font-bold text-black cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: accentColor }}
                  >
                    Guardar Item
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={300}
                  value={itemDescDraft}
                  onChange={(e) => setItemDescDraft(e.target.value)}
                  placeholder="Descrição ou detalhe opcional..."
                  className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </form>

              {/* Vault Items List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Itens Comunitários ({vaultItems.length})
                </h3>
                {vaultItems.length === 0 ? (
                  <p className="text-xs text-zinc-500 rounded-xl border border-white/10 bg-black/25 px-4 py-6 text-center">
                    Nenhum item guardado no baú do grupo ainda.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {vaultItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {item.quantity}x {item.name}
                          </div>
                          {item.description && (
                            <div className="text-[11px] text-zinc-400 truncate">{item.description}</div>
                          )}
                          <div className="text-[10px] text-zinc-500 mt-0.5">
                            Guardado por {item.addedByName}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleTakeVaultItem(item)}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white shrink-0 cursor-pointer"
                        >
                          <Backpack size={13} /> Pegar 1x
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Incoming Pending Trades */}
              {incomingPending.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Propostas Recebidas ({incomingPending.length})
                  </h3>
                  {incomingPending.map((offer) => (
                    <div
                      key={offer.id}
                      className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-semibold text-emerald-200">
                          De {offer.fromName} para {offer.toName}
                        </div>
                        <div className="text-sm font-bold text-white">
                          {[
                            offer.offerMoney > 0 ? `$ ${offer.offerMoney}` : '',
                            offer.itemName ? `${offer.itemQty}x ${offer.itemName}` : '',
                          ]
                            .filter(Boolean)
                            .join(' + ')}
                        </div>
                        {offer.itemDesc && (
                          <div className="text-xs text-zinc-300">{offer.itemDesc}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAcceptTrade(offer)}
                          className="min-h-[40px] px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-xs font-bold text-black cursor-pointer"
                        >
                          Aceitar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeclineOrCancel(offer, 'declined')}
                          className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-200 cursor-pointer"
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Send New Trade Offer */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Send size={15} style={{ color: accentColor }} />
                  Enviar Ouro ou Item a Outro Jogador
                </h3>
                {!myCharacter ? (
                  <p className="text-xs text-zinc-400">
                    Vincule sua conta a um personagem na mesa pelo Lobby para enviar trocas diretas.
                  </p>
                ) : tradeRecipients.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    Nenhum outro jogador com personagem vinculado no Lobby no momento.
                  </p>
                ) : (
                  <form onSubmit={handleSendTrade} className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <label className="text-[11px] text-zinc-400">
                        Destinatário
                        <select
                          value={targetCharId}
                          onChange={(e) => setTargetCharId(e.target.value)}
                          className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                        >
                          {tradeRecipients.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} ({r.assignedPlayerName || 'Jogador'})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-[11px] text-zinc-400">
                        Enviar Ouro ($ Disponível: {myCharacter.money ?? 0})
                        <input
                          type="number"
                          min={0}
                          max={myCharacter.money ?? 0}
                          value={tradeMoneyDraft}
                          onChange={(e) => setTradeMoneyDraft(e.target.value)}
                          className="mt-1 w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                        />
                      </label>
                    </div>

                    {localInventoryItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-zinc-400 mr-1">Anexar da mochila:</span>
                        {localInventoryItems.slice(0, 6).map((inv) => (
                          <button
                            key={inv.id}
                            type="button"
                            onClick={() => {
                              setTradeItemNameDraft(inv.name);
                              setTradeItemQtyDraft('1');
                              setTradeItemDescDraft(inv.description || '');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-zinc-200 cursor-pointer"
                          >
                            {inv.name} ({inv.quantity}x)
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        maxLength={60}
                        value={tradeItemNameDraft}
                        onChange={(e) => setTradeItemNameDraft(e.target.value)}
                        placeholder="Nome do item (opcional)..."
                        className="sm:col-span-2 rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={tradeItemQtyDraft}
                        onChange={(e) => setTradeItemQtyDraft(e.target.value)}
                        placeholder="Qtd"
                        className="rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy}
                        className="min-h-[40px] px-4 rounded-xl text-xs font-bold text-black cursor-pointer disabled:opacity-50"
                        style={{ backgroundColor: accentColor }}
                      >
                        Enviar Proposta
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Other / Recent Trade Offers */}
              {otherTrades.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Minhas Trocas & Histórico
                  </h3>
                  {otherTrades.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">
                          {t.fromName} → {t.toName}
                        </span>
                        <span className="text-zinc-400 ml-2">
                          {[
                            t.offerMoney > 0 ? `$ ${t.offerMoney}` : '',
                            t.itemName ? `${t.itemQty}x ${t.itemName}` : '',
                          ]
                            .filter(Boolean)
                            .join(' + ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            t.status === 'accepted'
                              ? 'text-emerald-300 font-semibold'
                              : t.status === 'pending'
                              ? 'text-amber-300 font-semibold'
                              : 'text-zinc-500'
                          }
                        >
                          {t.status === 'accepted'
                            ? 'Aceita'
                            : t.status === 'pending'
                            ? 'Pendente'
                            : t.status === 'declined'
                            ? 'Recusada'
                            : 'Cancelada'}
                        </span>
                        {t.status === 'pending' && t.fromUid === currentUid && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeclineOrCancel(t, 'cancelled')}
                            className="px-2.5 py-1 rounded-lg bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
