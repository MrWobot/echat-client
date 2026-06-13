import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import IgnoresManager from '../../ignores/IgnoresManager';
import MessageGroupViewModel from './MessageGroupViewModel';
import CommentsViewModel from './CommentsViewModel';
import EChatUserAPI from '../../api/EChatUserAPI';
export default class WallPostViewModel extends MessageGroupViewModel{
	constructor({message, remove, wallConversationId, reactToMessage}){
		super({message, remove});
		this._messageId = message.id;
		this._wallConversationId = wallConversationId;
		this._reactToMessage = reactToMessage;
		this.dispose = this.dispose.bind(this);
		this.clickedComments = this.clickedComments.bind(this);
		this.scrollToInput= this.scrollToInput.bind(this);
		if(message.childConversationId){
			this._comments = new CommentsViewModel({conversationId:message.childConversationId});
		}
		exposeBinding(this, 'comments', ()=>this.comments);
		this.clickedReact=()=>this._reactToMessage({model:message});
	}
	get comments(){
		return this._comments;
	}
	clickedComments(){			
		if(!this._comments){
			const wallConversationId = this._wallConversationId;
			this._comments = new CommentsViewModel({
				getCommentsConversation:
					()=>EChatUserAPI.instance
					.getWallCommentsConversation({
						wallConversationId,
						wallMessageId:this._messageId
					})
			});
			this.bindingsHandler.changed('comments', this.comments);
		}
		if(this._comments.loaded){
			setTimeout(this.scrollToInput, 0);
		}
		else{
			let disposeLoadedEventListener;
			disposeLoadedEventListener = this._comments.addEventListener('loaded', ()=>{
				disposeLoadedEventListener();
				setTimeout(this.scrollToInput, 0);
			});
		}
	}
	scrollToInput(){
		this.dispatchEvent({type:'scrollToInput'});
	}
	dispose(){
		this._comments?.dispose();
		super.dispose();
	}
}