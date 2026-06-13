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
export default class UploadPictureViewModel extends UploadMultimediaItemBaseViewModel{
	static initialize({api}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UploadPictureViewModel({api});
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
		this._prepareImageUpload = this._prepareImageUpload.bind(this);
		this._uploadToServer = this._uploadToServer.bind(this);
		this._loadImg = this._loadImg.bind(this);
		this._setImg = this._setImg.bind(this);
		this._setFields = this._setFields.bind(this);
		this._setAspectRatio = this._setAspectRatio.bind(this);
		this.addEventListener('changed', this._superChanged);
		exposeBinding(this, 'img', ()=>this.img);
		exposeBinding(this, 'croppingRectangle', ()=>this.croppingRectangle, (value)=>this.croppingRectangle = value);
		exposeBinding(this, 'aspectRatio', ()=>this.aspectRatio);
		exposeBinding(this, 'loaded', ()=>this.loaded);
		exposeBinding(this, 'setAsMain', ()=>this.setAsMain, (value)=>this.setAsMain = value);
		exposeBinding(this, 'hasSetAsMain', ()=>this.hasSetAsMain);
	}
	set setAsMain(value){
		if(this._setAsMain===value)return;
		this._setAsMain = value;
		this.bindingsHandler.changed('setAsMain', value);
	}
	get setAsMain(){
		return this._setAsMain;
	}
	get loaded(){
		return true;
	}
	get img(){
		return this._img;
	}
	_setImg(value){
		this._img = value;
		this.bindingsHandler.changed('img', value);
	}
	get aspectRatio(){
		return this._aspectRatio;
	}
	_setAspectRatio(value){
		if(this._aspectRatio===value)return;
		this._aspectRatio = value;
		this.bindingsHandler.changed('aspectRatio', value);
	}
	get croppingRectangle(){
		return this._croppingRectangle;
	}
	set croppingRectangle(value){
		this._croppingRectangle = value;
	}
	get hasSetAsMain(){
		return this._hasSetAsMain;
	}
	showNew({file, upload, callback, fields, aspectRatio, hasSetAsMain}){
		this._upload = upload;
		this._callback = callback;
		this._hasSetAsMain = hasSetAsMain?true:false;
		this.bindingsHandler.changed('hasSetAsMain', hasSetAsMain);
		if(isNullOrUndefined(fields))
			fields=UploadMultimediaFields.All;
		this._setFields(fields);
		this._setAspectRatio(aspectRatio);
		this.clear();
		const withFile = (file)=>{
			if(isNullOrUndefined(file)){
				return false;
			}
			this.visible = true;
			return this._loadImg(file).then(img=>{
				this._setImg(img);			
				return true;
			});
		};
		if(isNullOrUndefined(file))
			return _pickFile({accept:'image/png, image/jpeg, image/webp'}).then(withFile);
		return withFile(file);
	}
	get fields(){
		return this._fields;
	}
	_setFields(value){
		if(this._fields===value)return;
		this._fields = value;
		this.bindingsHandler.changed('fields', value);
		this.bindingsHandler.changed('uploadDisabled', this.uploadDisabled);
	}
	clear(){
		this._setImg(null);
		super.clear();
	}
	dispose(){
		super.dispose();
	}
	_loadImg(file){
		this._file = file;
		return new Promise((resolve, reject)=>{
			const fiileReader = new FileReader();
			fiileReader.onload = function() {
				const img = new Image();
				img.onload = function() {
					resolve(img);
				};
				img.onerror = reject;
				img.src = fiileReader.result;
			};
			fiileReader.readAsDataURL(file);
		});
	}
	upload(){
		const {img, croppingRectangle}=this;
		const fileName = this._file.name.split('.')[0]+'.webp';
		const busyHandle = this._busyHandles.take();
		try{
			return cropImage({img, croppingRectangle, format:FORMAT, quality:1})
			.then(({blob, dimensions})=>this._prepareImageUpload({
				blob, dimensions,
				fileName
			}))
			.then(this._uploadToServer)
			.then(({userMultimediaItem})=>{
				this.visible = false;
				busyHandle.dispose();
				this._callback({error:null, userMultimediaItem});
			})
			.catch((err)=>{
				console.error(err);
				busyHandle.dispose();
				this._callback({error:err, fileName});
			});
		}
		catch(err){
			console.error(err);
			busyHandle.dispose();
		}
	}
	_prepareImageUpload({blob, dimensions, fileName}){
		const {xRating, _visibleTo, description}=this;
		return this._upload({
			fileInfo:{
				size:blob.size,
				type:FORMAT,
				name:fileName,
				lastModified:null
			},
			xRating,
			visibleTo:_visibleTo,
			description,
			setAsMain:this._hasSetAsMain&&this._setAsMain
		})
		.then((res)=>{
			const {userMultimediaItem, failedReason}=res;
			if(!isNullOrUndefined(failedReason)){
				throw new MultimediaError(failedReason);
			}
			return {blob, userMultimediaItem:UserMultimediaItemViewModelsManager.instance.create(userMultimediaItem)};
		});
	}
	_uploadToServer({blob, userMultimediaItem}){
		return blob.arrayBuffer().then(buf=>this._postToServer({buf, userMultimediaItem}));
	}
	_postToServer({buf, userMultimediaItem}){	
		return new Promise((resolve, reject)=>{
			var uint8Array = new Uint8Array(buf);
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
			request.open("POST", MultimediaToken.fromString(userMultimediaItem.multimediaToken).uploadUrl, false);
			request.send(uint8Array);
		});
	}
	_superChanged(){
		this.bindingsHandler.changed('uploadDisabled', this.uploadDisabled);
	}
}