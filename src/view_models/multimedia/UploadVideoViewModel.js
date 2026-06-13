import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _pickFile from '../../core/_pickFile';
import cropImage from '../../image_processing/cropImage';
import MultimediaError from '../../errors/MultimediaError';
import MultimediaToken from '../../multimedia/MultimediaToken';
import Constants from '../../constants/Generated';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
import UploadMultimediaItemBaseViewModel from './UploadMultimediaItemBaseViewModel';
import UserMultimediaItemViewModelsManager from '../../multimedia/UserMultimediaItemViewModelsManager';
let instance;
const DONE =  (typeof XMLHttpRequest.DONE !== 'undefined') ? XMLHttpRequest.DONE : 4;
const FORMAT = 'image/webp';
export default class UploadVideoViewModel extends UploadMultimediaItemBaseViewModel{
	static initialize({api}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UploadVideoViewModel({api});
		return instance;
	}
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not Initialized');
		return instance;
	}
	constructor({api}){
		super({api});
		this._api = api;
		this.showNew = this.showNew.bind(this);
		this.dispose = this.dispose.bind(this);
		this.upload = this.upload.bind(this);
		this._superChanged = this._superChanged.bind(this);
		this._prepareVideoUpload = this._prepareVideoUpload.bind(this);
		this._uploadToServer = this._uploadToServer.bind(this);
		this._loadVideo = this._loadVideo.bind(this);
		this._setVideo = this._setVideo.bind(this);
		this._setFields = this._setFields.bind(this);
		this.addEventListener('changed', this._superChanged);
		exposeBinding(this, 'video', ()=>this.video);
		exposeBinding(this, 'loaded', ()=>this.loaded);
	}
	get loaded(){
		return !isNullOrUndefined(this._arrayBuffer);
	}
	get video(){
		return this._video;
	}
	_setVideo(value){
		this._video = value;
		this.bindingsHandler.changed('video', value);
	}
	showNew({file, upload, callback, fields}){
		this._upload = upload;
		this._callback = callback;
		this._arrayBuffer = null;
		if(isNullOrUndefined(fields))
			fields=UploadMultimediaFields.All;
		this._setFields(fields);
		this.clear();
		const withFile = (file)=>{
			if(isNullOrUndefined(file)){
				return false;
			}
			this.visible = true;
			var URL = window.URL || window.webkitURL;
			const src = URL.createObjectURL( file );
			this._setVideo(src);
			return this._loadVideo(file).then(video=>{
				this._setVideo(video);
				return true;
			});
		};
		if(isNullOrUndefined(file))
			return _pickFile({accept:'video/mp4,video/mpeg,video/ogg,video/webm'}).then(withFile);
		return withFile(file);
	}
	clear(){
		super.clear();
	}
	dispose(){
		super.dispose();
	}
	_loadVideo(file){
		this._file = file;
		if(this._cancelCurrentLoad)
			this._cancelCurrentLoad();
		let cancelled = false;
		this._cancelCurrentLoad = ()=>cancelled=true;
		const self = this;
		return new Promise((resolve, reject)=>{
			const fileReader = new FileReader();
			fileReader.onload = function() {
				if(cancelled)return;
				self._arrayBuffer = fileReader.result;
				self.bindingsHandler.changed('loaded', self.loaded);
			};
			fileReader.readAsArrayBuffer(file);
		});
	}
	upload(){
		const {video}=this;
		const handle = this._busyHandles.take();
		this._prepareVideoUpload({
			file:this._file
		})
		.then(this._uploadToServer)
		.then(({userMultimediaItem})=>{
			this.visible = false;
			this._callback({error:null, userMultimediaItem});
		})
		.catch((err)=>{
			console.error(err);
			this._callback({error:err});
		});
		
	}
	_prepareVideoUpload({file}){
		const {xRating, _visibleTo, description}=this;
		return this._upload({
			fileInfo:file,
			xRating,
			visibleTo:_visibleTo,
			description
		})
		.then((res)=>{
			const {userMultimediaItem, failedReason}=res;
			if(!isNullOrUndefined(failedReason)){
				throw new MultimediaError(failedReason);
			};
			return {userMultimediaItem:UserMultimediaItemViewModelsManager.instance.create(userMultimediaItem)};
		});
	}
	_uploadToServer({userMultimediaItem}){
		return this._postToServer({userMultimediaItem});
	}
	_postToServer({userMultimediaItem}){	
		return new Promise((resolve, reject)=>{
			var request = new XMLHttpRequest();
			const handleReadyStateChange = ()=>{
				if (request.readyState !== DONE) 
					return;
				const {status}= request;
				this._currentRequest = null;
				if (status === 0 || (status >= 200 && status < 400))
					return resolve({userMultimediaItem});
				reject(new Error(`Failed with status code ${request.status}`));
			};
			request.addEventListener('readystatechange', handleReadyStateChange);
			request.open("POST", userMultimediaItem.multimediaTokenObject.uploadUrl, false);
			request.send(this._arrayBuffer);
		});
	}
	_superChanged(){
		this.bindingsHandler.changed('uploadDisabled', this.uploadDisabled);
	}
}