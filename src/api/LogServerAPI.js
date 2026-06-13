import LogServerUrls from '../urls/LogServerUrls';
import eventEnable from '../core/eventEnable';
import isNullOrUndefined from '../core/isNullOrUndefined';
import ConsoleOverloads from '../core/ConsoleOverloads';
import LoopBreak from '../core/LoopBreak';
import BrowserHelper from '../browser/BrowserHelper';
import BreadcrumbType from '../enums/BreadcrumbType';
import Platform from '../enums/Platform';
import NativeAPI from './NativeAPI';
import {LoggedSession, LoggedError, Breadcrumb} from '../messages';
const DONE =  (typeof XMLHttpRequest.DONE !== 'undefined') ? XMLHttpRequest.DONE : 4;
class LogServerAPI{
	static initialize(project){
		ConsoleOverloads.overloadError(LogServerAPI.logError);
		if(NativeAPI.isNative){
			const nativeSessionId = window.NativeToJavaScriptInterface.getLogSessionId();
			if(nativeSessionId>0){
				LogServerAPI._sessionId = nativeSessionId;
				console.log('used native sessionId '+LogServerAPI._sessionId);
				return Promise.resolve();
			}
		}
		return LogServerAPI._logSession(project);
	}
	static logError(error){
		try{
			if(isNullOrUndefined(error))return;
			if(!LogServerAPI._loopBreakSendError)
				LogServerAPI._loopBreakSendError= new LoopBreak();
			if(LogServerAPI._loopBreakSendError.trigger())return;
			const platform=LogServerAPI._getPlatform(),
			browser=BrowserHelper.getBrowserType();
			if(typeof(error)==='object'){
				LogServerAPI._logError({
					sessionId:LogServerAPI._sessionId,
					atClientUTC:LogServerAPI._getAtClientUTC(),
					stack:error.stack,
					message:error.message,
					platform,
					browser
				});
				return;
			}
			if(typeof(error)!=='string'){
				error = String(error);
			}
			LogServerAPI._logError({
				sessionId:LogServerAPI._sessionId,
				atClientUTC:LogServerAPI._getAtClientUTC(),
				stack:error,
				message:error,
				platform,
				browser
			});
		}
		catch(err){
			console.log(err);
		}
	}
	//LogServerAPI.logBreadcrumb({breadcrumbType:BreadcrumbType.Test, value:'test'});
	static logBreadcrumb({breadcrumbType, value}){
		try{
			if(isNullOrUndefined(value)){
				value = null;
			}
			else{
				if(typeof(value)==='object')
					value = JSON.stringify(value);
			}
			const request = new XMLHttpRequest();
			request.addEventListener("error", console.log);
			/*request.addEventListener('readystatechange', ()=>{
				if (request.readyState !== DONE) return;
				const {status}= request;
				if (!(status === 0 || (status >= 200 && status < 400)))
					return;
			});*/
			request.open('POST', LogServerUrls.logBreadcrumb, true);
			request.send(JSON.stringify(Breadcrumb.toJSON({
				sessionId:LogServerAPI._sessionId,
				atClientUTC:LogServerAPI._getAtClientUTC(),
				platform:LogServerAPI._getPlatform(),
				browser:BrowserHelper.getBrowserType(),
				typeId:breadcrumbType,
				value
			})));
		}
		catch(err){
			console.log(err);
		}
	}
	static _logSession(project){
		return new Promise((resolve, reject)=>{
			try{
				const request = new XMLHttpRequest();
				request.addEventListener("error", console.log);
				request.addEventListener('readystatechange', ()=>{
					if (request.readyState !== DONE) return;
					const {status}= request;
					if (!(status === 0 || (status >= 200 && status < 400)))
						return reject();
					LogServerAPI._sessionId = parseInt(request.responseText);
					resolve();
					//LogServerAPI.logBreadcrumb({breadcrumbType:BreadcrumbType.Test, value:'test'});
				});
				request.open('POST', LogServerUrls.logSession, true);
				request.send(JSON.stringify(LoggedSession.toJSON({
					atClientUTC:LogServerAPI._getAtClientUTC(),
					platform:LogServerAPI._getPlatform(),
					browser:BrowserHelper.getBrowserType(),
					url:window.location.href,
					project
				})));
			}
			catch(err){
				reject(err);
			}
		});
	}
	static _logError(obj){
		const request = new XMLHttpRequest();
		request.addEventListener('readystatechange', ()=>{
			if (request.readyState !== DONE) return;
			const {status}= request;
			if (!(status === 0 || (status >= 200 && status < 400)))
				console.log('something went wrong');
		});
		request.open('POST', LogServerUrls.logError, true);
		request.send(JSON.stringify(LoggedError.toJSON(obj)));
	}
	static _getPlatform(){
		let platform = NativeAPI.platform;
		if(isNullOrUndefined(platform))
			platform=Platform.Browser;
		return platform;
	}
	static _getAtClientUTC(){
		return new Date().getTime();
	}
}
LogServerAPI._sessionId =0;
window['LogServerAPI']=LogServerAPI;
export default LogServerAPI;