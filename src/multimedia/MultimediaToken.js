import Constants from '../constants/Generated';
import RunningMode from '../RunningMode';
import isNullOrUndefined from '../core/isNullOrUndefined';
import MultimediaType from '../enums/MultimediaType';
import Urls from '../urls/Urls';
import MultimediaSubType from '../enums/MultimediaSubType';
export default class MultimediaToken{
	constructor({version, nodeId, multimediaType, millisecondsUTC, 
		token, extension, raw}){
		this.getUrl = this.getUrl.bind(this);
		this._raw = raw;
		this._version = version;
		this._nodeId = nodeId;
		this._multimediaType = multimediaType;
		this._millisecondsUTC = millisecondsUTC;
		this._token = token;
		this._extension = extension;
	}
	get raw(){
		return this._raw;
	}
	get version(){
		return this._version;
	}
	get nodeId(){
		return this._nodeId;
	}
	get multimediaType(){
		return this._multimediaType;
	}
	get millisecondsUTC(){
		return this._millisecondsUTC;
	}
	get token(){
		return this._token;
	}
	get extension(){
		return this._extension;
	}
	getUrl(multimediaSubType){
		let url;
		if(isNullOrUndefined(this._mapMultimediaSubTypeToUrl)){
			this._mapMultimediaSubTypeToUrl = new Map();
		}
		else{
			url = this._mapMultimediaSubTypeToUrl.get(multimediaSubType);
			if(url)return url;
		}
		let fileNameSuffix, extension;
		switch(multimediaSubType){
			case MultimediaSubType.ThumbnailPicture:
				fileNameSuffix='_';
				if(this.multimediaType===MultimediaType.MessageVideo)
					extension = '.webp';
				else
					extension = this.extension;
				break;
			case MultimediaSubType.MicroRoundedThumbnail:
				fileNameSuffix='_r';
				if(this.multimediaType===MultimediaType.MessageVideo)
					extension = '.webp';
				else
					extension = this.extension;
				break;
			default:
				fileNameSuffix='';
				extension = this.extension;
				break;
		}
		const date = new Date(this._millisecondsUTC);
		url = `${this._rootUrl}/${Constants.Routes.MULTIMEDIA_SERVER_MULTIMEDIA}${MultimediaType.getPath(this.multimediaType)}/${date.getUTCFullYear()}/${(date.getUTCMonth()+1)}/${date.getUTCDate()}/${date.getUTCHours()}/${date.getUTCMinutes()}/${this.token}${fileNameSuffix}${extension}`;
		this._mapMultimediaSubTypeToUrl.set(multimediaSubType, url);
		return url;
	}
	get url(){
		throw new Error('use getUrl');
		if(!isNullOrUndefined(this._url))
			return this._url;
		const date = new Date(this._millisecondsUTC); 
		this._url = `${this._rootUrl}/${Constants.Routes.MULTIMEDIA_SERVER_MULTIMEDIA}${MultimediaType.getPath(this.multimediaType)}/${date.getUTCFullYear()}/${(date.getUTCMonth()+1)}/${date.getUTCDate()}/${date.getUTCHours()}/${date.getUTCMinutes()}/${this.token}${this.extension}`; 
		return this._url;
	}
	get uploadUrl(){
		const path = `${Constants.Routes.MULTIMEDIA_SERVER_UPLOAD}?${Constants.Parameters.MULTIMEDIA_TOKEN}=${this.token}`;
		if(RunningMode.isDevelopment){
			return `${this._rootUrl}/${path}`;
		}
		const domain = window.mapNodeIdToMultimediaServerDomain[this.nodeId];
		console.log('domain was: '+domain);
		console.log(this._rootUrl);
		return `https://${domain}/${path}`;
	}
	get _rootUrl(){
		if(RunningMode.isDevelopment){
			return `http://${window.location.hostname}:${Urls.backendPort}`;
		}
		const domain = window.mapNodeIdToMultimediaServerDomain[this.nodeId];
		return `https://${domain}`;
		
	}
	static fromString(multimediaToken){
		const splits = multimediaToken.split('_');
		const version = parseInt(splits[0]);
		let nodeId, multimediaType, millisecondsUTC, token, extension;
		if(version===1){
			nodeId = parseInt(splits[1]);
			multimediaType = parseInt(splits[2]);
			millisecondsUTC = parseInt(splits[3])*1000;
			token = splits[4];
			extension = splits[5];
		}
		else{
			throw new Error(`Not implemented for version ${version}`);
		}
		return new MultimediaToken({version, nodeId, multimediaType,
			millisecondsUTC, token, extension, raw:multimediaToken});
	}
}