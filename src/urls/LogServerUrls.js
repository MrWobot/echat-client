import RunningMode from '../RunningMode';
import ConstantsGenerated from '../constants/Generated';
import Urls from './Urls';
let root;
		if(RunningMode.isDevelopment||window.location.href.indexOf('localhost')>0){
			const backendPort = Urls.backendPort;
			const backendPortString = backendPort!==null?`:${backendPort}`:'';
			root = `${window.location.protocol}//${window.location.hostname}${backendPortString}/`;
		}
		else
			root =`https://log.objmesh.com/`;
const getUrl=(route)=>`${root}${route}`;
const R = ConstantsGenerated.RoutesWithoutSlash;
const LogServerUrls = {
	root,
	logError:getUrl(R.LOG_SERVER_LOG_ERROR),
	logSession:getUrl(R.LOG_SERVER_LOG_SESSION),
	logBreadcrumb:getUrl(R.LOG_SERVER_LOG_BREADCRUMB)
};
export default LogServerUrls;