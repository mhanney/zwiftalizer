import { Network } from "../../types/network";
import { Expressions } from "../extractor/expressions";
import { parseToDataSeries } from "./parseToDataSeries";
import { parseNetworkUdpMetrics } from "./parseNetworkUdpMetrics";
import { DataSeries } from "../../types/dataSeries";
import { mergePoints } from "../utils/mergePoints";

function parseNetwork(input: string[]): Network {
  //const ctsErrors: DataSeries = parseToDataSeries(input, Expressions.networkErrorsCtS);
  const curlErrors: DataSeries = parseToDataSeries(
    input,
    Expressions.networkErrorsCurl,
  );
  const znetErrors: DataSeries = parseToDataSeries(
    input,
    Expressions.networkErrorsZnet,
  );
  //const conManagerErrors: DataSeries = parseToDataSeries(input, Expressions.networkErrorsConnectionManager);

  const errorsTcp: DataSeries = {
    columns: ["time", "errors"],
    points: mergePoints(curlErrors.points ?? [], znetErrors.points ?? []).sort(
      (a, b) => a[0] - b[0],
    ),
  };

  const network: Network = {
    disconnectsTcp: parseToDataSeries(
      input,
      Expressions.networkDisconnectsTCP,
      ["time", "disconnects"],
    ),
    connectionAttemptsUdp: parseToDataSeries(
      input,
      Expressions.networkUdpConnectionAttempt,
      ["time", "connection"],
    ),
    timeoutsTcp: parseToDataSeries(input, Expressions.networkTimeoutsTCP, [
      "time",
      "timeouts",
    ]),
    timeoutsUdp: parseToDataSeries(input, Expressions.networkTimeoutsUDP, [
      "time",
      "timeouts",
    ]),
    errorsTcp,
    disconnectsUdp: parseToDataSeries(
      input,
      Expressions.networkErrorsConnectionManager,
      ["time", "duration"],
      false,
    ),
    errorsUdp: parseToDataSeries(input, Expressions.networkErrorsCtS, [
      "time",
      "errors",
    ]),
    metricsUdp: parseNetworkUdpMetrics(input),
  };

  return network;
}

export { parseNetwork };
