import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import RichTextParser from '../../ui_core/RichTextParser';
import MessageChangeType from '../../enums/MessageChangeType';
import buildReplyTo from './buildReplyTo';
import Reactions from './Reactions';
import Picture from '../multimedia/Picture';
import Video from '../multimedia/Video';
import MultimediaType from '../../enums/MultimediaType';
import MessageBasic from './MessageBasic';
import './Message.css';
import './Content.css';
export default function MessageWithMultimediaAndReactionsAndReply({self, model, callbackChanged}){
	if(!self)self = this;
	MessageBasic({self, model, callbackChanged});
	const element = self.element;
	const disposes = self._disposes;
	if(model.replyMessage){
		element.insertBefore(buildReplyTo({disposes, model:model.replyMessage}), element.childNodes[0]);
	}
	const updateMultimediaItems = ()=>{
		console.log('CALLING updateMultimediaItems');
		console.log(model.userMultimediaItems);
		self._multimediaDisposes?.forEach(d=>d());
		if(isNullOrUndefined(self._multimediasElement)){
			self._multimediasElement = E.div('multimedias');
			element.appendChild(self._multimediasElement);
		}
		self._multimediasElement.innerHTML = null;
		model.userMultimediaItems?.forEach(u=>{
			try{
				let multimediaItem;
				console.log(u);
				switch(u.multimediaTokenObject.multimediaType){
					case MultimediaType.MessagePicture:
						multimediaItem = new Picture({model:u});
						break;
					case MultimediaType.MessageVideo:
						multimediaItem = new Video({model:u});
						break;
				}
				self._multimediasElement.appendChild(multimediaItem.element);
				if(isNullOrUndefined(self._multimediaDisposes))
					self._multimediaDisposes = [];
				self._multimediaDisposes.push(multimediaItem.dispose);
			}
			catch(err){
				console.error(err);
			}
		});
	};
	if(model.userMultimediaItems){
		updateMultimediaItems();
	}
	const baseHandleChanged = self._handleChanged;
	self._handleChanged = (params)=>{
		baseHandleChanged(params);
		const changeType = params.changeType;
		console.log('caught changed event');
		console.log(changeType);
		console.log((changeType&MessageChangeType.UserMultimediaItems)>0);
		if((changeType&MessageChangeType.Reactions)>0){
			const reactions = params.reactions;
			if(reactions){
				if(!self._reactions){
					self._reactions = new Reactions({model:reactions});
					element.appendChild(self._reactions.element);
				}
			}
			else{
				if(self._reactions){
					const reactionsView = self._reactions;
					self._reactions = null;
					reactionsView.dispose();
					const p = reactionsView.element.parentNode;
					p?.removeChild(reactionsView.element)
				}
			}
		}
		else if((changeType&MessageChangeType.UserMultimediaItems)>0){
			updateMultimediaItems();
		}
	};
	const baseDispose = self.dispose;
	self.dispose=()=>{
		baseDispose();
		self._multimediaDisposes?.forEach(d=>d());
		self._reactions?.dispose();
	};
	if(model.hasReactions){
		if(!self._reactions){//Just incase. This caused an issue before.
			self._reactions = new Reactions({model:model.reactions});
			element.appendChild(self._reactions.element);
		}
	}
}