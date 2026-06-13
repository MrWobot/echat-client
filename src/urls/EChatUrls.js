import Urls from './Urls';
import isNullOrUndefined from '../core/isNullOrUndefined';
import ConstantsGenerated from '../constants/Generated';
let domain = window.webSocketDomain;
if(isNullOrUndefined(domain)||domain==''){
	domain = 'ws.e-chat.live';
}
const url = `wss://${domain}:8443`;
console.log('domain is: '+domain);
console.log('url is: '+url);
const EChatUrls = {
	userWebSocketServer:`${Urls._getWebSocketRootThisDomain(url)}${ConstantsGenerated.Endpoints.ECHAT_USER_WEBSOCKET}`,
	roomWebSocketServer:`${Urls._getWebSocketRootThisDomain(url)}${ConstantsGenerated.Endpoints.ECHAT_ROOM_WEBSOCKET}`
};
console.log(EChatUrls);
export default EChatUrls;