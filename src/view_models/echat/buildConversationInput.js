import EmoticonsMenuViewModel from '../emoticons/EmoticonsMenuViewModel';
import UsernameSearchViewModel from './UsernameSearchViewModel';
import MentionViewModel from './MentionViewModel';
//import HashTagSearchInlineViewModel from './HashTagSearchInlineViewModel';
import KeyCode from '../../enums/KeyCode'; 
import HashTagSearchInlineViewModel from './HashTagSearchInlineViewModel';
import HashTagViewModel from './HashTagViewModel';
import EChatUserAPI from '../../api/EChatUserAPI';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
import UploadPictureViewModel from '../multimedia/UploadPictureViewModel';
import UploadVideoViewModel from '../multimedia/UploadVideoViewModel';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
import exposeBinding from '../../mvvm/exposeBinding';
import UploadMessagePictureViewModel from './UploadMessagePictureViewModel';
import UserMultimediaItemViewModelsManager from '../../multimedia/UserMultimediaItemViewModelsManager';
import ConstantsGenerated from '../../constants/Generated';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
const KEYS_TO_IGNORE = [KeyCode.ARROW_UP, KeyCode.ARROW_DOWN, KeyCode.ARROW_LEFT, KeyCode.ARROW_RIGHT];
export default function buildConversationInput({self, hideEmoticonsMenuOnSelect}){
	self.pickEmoticon = (callbackPickedEmoticon, callbackWhenDone)=>{
		EmoticonsMenuViewModel.instance.show({callbackPickedEmoticon, callbackWhenDone, hideOnSelect:hideEmoticonsMenuOnSelect});
	};
	self.doMentionSearch = ({str, callbackMention, position, keyCode})=>{
		if(KEYS_TO_IGNORE.indexOf(keyCode)>=0){
			return;
		}
		UsernameSearchViewModel.instance.show({
			api:EChatUserAPI.instance,
			position,
			searchString:str.substr(1, str.length-1), 
			callbackSelected:(model)=>{
				const {userId }= model;
				const mention = new MentionViewModel({userIdMentioning:userId});
				callbackMention(mention);
		}});
	};
	self.doHashTagSearch = ({str, callbackHashTag, position, keyCode})=>{
		if(KEYS_TO_IGNORE.indexOf(keyCode)>=0){
			return;
		}
		console.log(str);
		HashTagSearchInlineViewModel.instance.show({
			api:EChatUserAPI.instance,
			position,
			searchString:str.substr(1, str.length-1), 
			callbackSelected:(hashTag)=>{
				console.log(hashTag);
				callbackHashTag(hashTag);
		}});
	};
	Object.defineProperty(self, "currentHashTag", {		
		get (){
			const searchString = HashTagSearchInlineViewModel.instance.searchString;
			return !isNullOrUndefined(searchString)&&searchString.length>0?new HashTagViewModel({tag:searchString}):null;
		}
	});
	Object.defineProperty(self, "uploadMessageMultimedias", {		
		get (){
			return this._uploadMessageMultimedias;
		}
	});
	self.hideMentionSearch = ()=>{
		UsernameSearchViewModel.instance.hide();
	};
	self.hideHashTagSearch = ()=>{
		HashTagSearchInlineViewModel.instance.clear();
		HashTagSearchInlineViewModel.instance.hide();
	};
	self.handlePaste = (e)=>{
		e.preventDefault();
        const clipboardData = e.clipboardData || window.clipboardData;
        const items = clipboardData.items;
        //for (let i = 0; i < items.length; i++) {
		const item = items[0];
		if (item.kind === 'string' && (item.type === 'text/plain'||item.type === 'text/html')) {
			item.getAsString(function(text) {
				document.execCommand('insertText', false, text);
				console.log('Text pasted:', text);
			});
			return;
		}
		if (item.kind === 'file'){
			if(self._handleFile(item.getAsFile()))return;
		}
		Dialogs.show({
			options:[
				{text:'OK'}
			], 
			message:`Pasted content not yet supported!`,
			type:DialogType.Error
		});
        //}
	};
	self._handleFile = (file)=>{
		const {type}=file;
		if(type.startsWith('image/')) {
			self.uploadPicture({file});
			return true;
		}
		if (type.startsWith('video/')) {
			self.uploadVideo({file});
			return true;
		}	
		return false;
	};
	
	self.uploadPicture = (params)=>{
		params ||={};
		const {file} = params;
		if(self._checkNotTooManyUploads())return true;
		UploadPictureViewModel.instance.showNew({
			file,
			fields:UploadMultimediaFields.XRating|UploadMultimediaFields.Description, 
			upload:(params)=>self._uploadMessagePicture({
				conversationId:self._conversationId, 
				conversationType:self._conversationType, 
				...params}),
			callback:({error, userMultimediaItem})=>{
				if(error){
					console.error(error);
					return;
				}
				self._addUploadMessageMultimedia(
					new UploadMessagePictureViewModel({
						userMultimediaItem, 
						api:self._api, 
						remove:self._removeUploadMessageMultimedia
					}
				));
			}
		});
	};
	self.uploadVideo = (params) => {
		params ||={};
		const {file} = params;
		if(self._checkNotTooManyUploads())return true;
		UploadVideoViewModel.instance.showNew({
			file,
			fields:UploadMultimediaFields.XRating|UploadMultimediaFields.Description, 
			upload:(params)=>self._uploadMessageVideo({
				conversationId:self._conversationId, 
				conversationType:self._conversationType, 
				...params}),
			callback:({error, userMultimediaItem})=>{
				if(error){
					console.error(error);
					return;
				}
				self._addUploadMessageMultimedia(
					new UploadMessagePictureViewModel({
						userMultimediaItem, 
						api:self._api, 
						remove:self._removeUploadMessageMultimedia
					}
				));
			}
		});
	};
	self._removeUploadMessageMultimedia = (entry)=>{
		entry.dispose();
		const index = self._uploadMessageMultimedias.indexOf(entry);
		if(index>=0)
			self._uploadMessageMultimedias.splice(index, 1);
		self.bindingsHandler.changed('uploadMessageMultimedias', self._uploadMessageMultimedias);
	};
	self._addUploadMessageMultimedia = (entry)=>{
		if(!self._uploadMessageMultimedias)
			self._uploadMessageMultimedias = [entry];
		else
			self._uploadMessageMultimedias.push(entry);
		self.bindingsHandler.changed('uploadMessageMultimedias', self.uploadMessageMultimedias);
	};
	self._clearUploadMessageMultimedias = ()=>{
		self._uploadMessageMultimedias?.forEach(u=>u.dispose());
		self._uploadMessageMultimedias = [];
		self.bindingsHandler.changed('uploadMessageMultimedias', self._uploadMessageMultimedias);
	};
	self._checkNotTooManyUploads = ()=>{
		if(self._uploadMessageMultimedias
			&&self._uploadMessageMultimedias.length>=ConstantsGenerated.Lengths.MAX_N_MULTIMEDIA_ITEMS_PER_MESSAGE){
			Dialogs.show({
				options:[{text:'OK'}], 
				message:`You can upload a maximum of ${ConstantsGenerated.Lengths.MAX_N_MULTIMEDIA_ITEMS_PER_MESSAGE} images/pictures per message`,
				type:DialogType.Error
			});
			return true;
		}
		return false;
	};
	self._checkNotStillUploadingMultimedia = ()=>{
		if(self.uploadMessageMultimedias.filter(u=>u.userMultimediaItem.status!==MultimediaItemStatus.Live).length<=0)
			return true;
		Dialogs.show({
			options:[{text:'OK'}], 
			message:`Still uploading multimedia!`
		});
		return false;
	};
	self.handleDropFile = self._handleFile;
	self.pickEmoticon = self.pickEmoticon.bind(self);
	self.doMentionSearch = self.doMentionSearch.bind(self);
	self.hideMentionSearch= self.hideMentionSearch.bind(self);
	self.handlePaste = self.handlePaste.bind(self);
	self._checkNotTooManyUploads = self._checkNotTooManyUploads.bind(self);
	self.uploadPicture = self.uploadPicture.bind(self);
	self.uploadVideo = self.uploadVideo.bind(self);
	self._removeUploadMessageMultimedia = self._removeUploadMessageMultimedia.bind(self);
	self._addUploadMessageMultimedia = self._addUploadMessageMultimedia.bind(self);
	self._clearUploadMessageMultimedias = self._clearUploadMessageMultimedias.bind(self);
	self._checkNotStillUploadingMultimedia = self._checkNotStillUploadingMultimedia.bind(self);
	exposeBinding(self, 'uploadMessageMultimedias', ()=>self.uploadMessageMultimedias);
}