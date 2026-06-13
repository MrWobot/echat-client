const MultimediaItemStatus={
	None:0,
	PendingUpload:1,
	PendingModeration:2,
	Live:3,
	ModerationDeleted:4,
	Failed:5
};
MultimediaItemStatus.getClassName = (value)=>{
	switch(value){
		case MultimediaItemStatus.None:
			return 'status-none';
		case MultimediaItemStatus.PendingUpload:
			return 'status-pending-upload';
		case MultimediaItemStatus.PendingModeration:
			return 'status-pending-moderation';
		case MultimediaItemStatus.Live:
			return 'status-live';
		case MultimediaItemStatus.ModerationDeleted:
			return 'status-moderation-deleted';
		case MultimediaItemStatus.Failed:
			return 'status-failed';
		default:
			throw new Error('Not implemented')
	}
};
export default MultimediaItemStatus;
