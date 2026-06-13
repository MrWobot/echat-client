import exposeBinding from '../../mvvm/exposeBinding';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
export default function buildReplyTo({self}){
	exposeBinding(self, 'replyTo', ()=>self._replyTo);
	const setReplyTo = (value)=>{
		if(self._replyTo===value)return;
		self._replyTo = value;
		self.bindingsHandler.changed('replyTo', value);
	};
	self.clearReplyTo = (()=>{
		setReplyTo(null);
		self._replyToMessageId = null;
	}).bind(self);
	let cancelCurrent = null;
	self.replyToMessage = ((params) =>{
		setReplyTo(null);
		let cancelled = false;
		if(cancelCurrent)cancelCurrent();
		cancelCurrent = ()=>cancelled = true;
		const {model}= params;
		const {userId, id} = model;
		self._replyToMessageId = id;
		const userProfileSummary = UserProfileSummarysManager
			.instance.getUserProfileSummaryViewModel(userId);
		userProfileSummary.whenLoaded().then(()=>{
			if(cancelled)return;
			cancelCurrent = null;
			const {username}=userProfileSummary;
			setReplyTo({username, id});
		}).catch((err)=>{
			console.error(err);
			if(cancelled)return;
		});
	}).bind(self);
}