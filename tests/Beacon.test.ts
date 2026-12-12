import { PlayerInfo, PlayerType } from "@openfront/engine-api/game/GameTypes";
import { cast, interest, rules } from "@openfront/engine-api/Ultimates";
import { Executor } from "@openfront/engine/execution/ExecutionManager";
import { SpawnExecution } from "@openfront/engine/execution/SpawnExecution";
import { setup } from "./util/Setup";
import { executeTicks } from "./util/utils";
it("rejects early, double and cross-choice use", () => {
  expect(cast(0, 299, "bank")).toBe(0);
  expect(cast(300, 899, "bank")).toBe(0);
  expect(cast(300, 900, "industry")).toBe(0);
  expect(cast(300, 900, "bank")).toBe(900);
  expect(interest(90000000n)).toBe(rules.cap);
});
for (const key of ["bank", "industry"] as const)
  it("applies " + key + " in the original game", async () => {
    const game = await setup("plains", { infiniteGold: false });
    const info = new PlayerInfo(
      "Beacon",
      PlayerType.Human,
      "client123",
      "Beacon",
    );
    game.addPlayer(info);
    game.addExecution(new SpawnExecution("TESTGAME1", info, game.ref(10, 10)));
    executeTicks(game, 301);
    const p = game.player(info.id);
    p.addGold(50000n);
    const amount = p.gold();
    const manager = new Executor(game, "TESTGAME1", info.clientID!);
    for (let i = 0; i < 2; i++)
      manager.createExec({ type: "ultimate", key, clientID: info.clientID! });
    expect(p.ultimate).toBe(key === "bank" ? 301 : -301);
    expect(p.gold()).toBe(amount + (key === "bank" ? interest(amount) : 0n));
    const before = p.gold();
    const wage = game.config().goldAdditionRate(p);
    executeTicks(game, 1);
    expect(p.gold() - before).toBe(wage * (key === "bank" ? 1n : rules.wages));
  });
