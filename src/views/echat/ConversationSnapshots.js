import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Messages from './Messages';
import ConversationSnapshot from './ConversationSnapshot';
import ConversationSnapshotMessage from './ConversationSnapshotMessage';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import buildNewLatestHandling from './buildNewLatestHandling';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import './ConversationSnapshots.scss';
export default class ConversationSnapshots{
	constructor({model, eventNameBringToTop}){
		this._model = model;
		this.dispose = this.dispose.bind(this);
		this._element = E.div('conversation-snapshots');
		this._messages = new Messages({model, 
			createMessageGroup:(params)=>new ConversationSnapshot(params),
			createMessage:(params)=>new ConversationSnapshotMessage(params)
		});
		const disposes = (this._disposes = []);
		const messagesElement = this._messages.element;
		[
			_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
			'new-messages-button', model.loadLatest, disposes, 'new mentions'),
			_createImageHoverTextButton(i('UpArrow2'), i('UpArrowHover'),
			'go-to-latest-button', model.loadLatest, disposes, 'latest mentions')
		]
		.forEach(e=>messagesElement.insertBefore(e, messagesElement.childNodes[0]));
		this._element.appendChild(this._messages.element);
		buildNewLatestHandling({self:this, model});
		PropertyBindingFactory.standard(this, model, 'loading', 
			(loading)=>_addElseRemoveClass(loading, 'loading', this._element));
		PropertyBindingFactory.standard(this, model, 'loadedSuccessfully', 
			(loadedSuccessfully)=>_addElseRemoveClass(loadedSuccessfully, 'loaded-successfully', this._element));
		//setTimeout(this._widthCssUpdater.update, 0);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
		this.myBindings?.dispose();
	}
}