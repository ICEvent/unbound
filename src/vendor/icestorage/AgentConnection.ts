import type { ActorConnection, DiscoverableActor } from './ValidatedBinding';

interface PrincipalLike { toText(): string }
export interface AgentLike { getPrincipal(): Promise<PrincipalLike> }
export interface ActorInspector<K> {
  canisterIdOf(actor: DiscoverableActor<K>): PrincipalLike;
  agentOf(actor: DiscoverableActor<K>): AgentLike | undefined;
}

/** Supply the official ICP Actor static inspection methods via the inspector.
 * The actor factory and inspector are trusted application dependencies.
 * Identity replacement requires reconnecting; server ACL remains authoritative.
 */
export function agentConnector<K>(
  createActor: (endpoint: string) => Promise<DiscoverableActor<K>>,
  inspector: ActorInspector<K>
): (endpoint: string) => Promise<ActorConnection<K>> {
  return async endpoint => {
    const actor = await createActor(endpoint);
    const actual = inspector.canisterIdOf(actor).toText();
    if (actual !== endpoint) throw {code:'unauthorized',message:'Actor canister mismatch'};
    const agent = inspector.agentOf(actor);
    if (!agent) throw {code:'invalid-response',message:'Actor agent unavailable'};
    const caller = (await agent.getPrincipal()).toText();
    if (!caller || caller === '2vxsx-fae') throw {code:'unauthorized',message:'Authenticated agent required'};
    return {actor,endpoint:actual,caller,currentCaller:async()=> (await agent.getPrincipal()).toText()};
  };
}

