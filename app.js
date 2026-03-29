import express from 'express';
import pkg from 'pg';
import session from 'express-session';

const { Pool } = pkg;
const app = express();
const PORT = process.env.PORT || 3000;
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false 
  }
});

app.use(session({
  secret: 'FttHKMbTz6HzbXDX', 
  resave: false,              
  saveUninitialized: false,   
}));
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    next();
});



//all page render
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/add', (req, res) => {
    res.render('add_diary_room', {validator: ''});
});

app.get('/look', (req, res) => {
    res.render('find_room', {find_check:''});
});

//adding user and diary 
app.get('/user', (req, res) => {
    res.render('user_seed_room');
});



//create seed and password 
app.post('/input', async (req, res) => {
    let input = req.body.seed.trim().toLowerCase()
    let password = req.body.password.trim().toLowerCase()
    const val = await pool.query('SELECT * FROM validatory_list_diary');
    const seeds = val.rows.map(row => row.seed);
    if(seeds.includes(input)){
        res.render("add_diary_room",{validator:'The room already exists'})
    }
    else{
        const add = await pool.query('INSERT INTO validatory_list_diary (seed, password) VALUES ($1, $2)',[input, password]);
       res.render("add_diary_room", { validator: `Room has been made!<br><br>
                                                Room: <span style="color:black; font-weight:bold; font-family:monospace;">${input}</span>
                                                &nbsp; Password: <span style="color:black; font-weight:bold; font-family:monospace;">${password}</span>
                                                <br><br>Do not forget: it cannot be changed.`
})
    }
    console.log(seeds);
});


//validating user seed and pass then show up the content
app.post('/user', async (req, res) => {
    let input = req.body.room_seed.trim().toLowerCase()
    let password = req.body.room_password.trim().toLowerCase()

    try {
        const userQuery = await pool.query('SELECT id FROM validatory_list_diary WHERE seed = $1 AND password = $2',[input, password]);
        
        if (userQuery.rows.length > 0) {
            const userId = userQuery.rows[0].id;
            //session to parse it
            req.session.userId = userQuery.rows[0].id;
            req.session.seedName = input;
            res.redirect('/room');
        } else {
            res.render('find_room', { find_check: 'Room or Password is wrong!'});
        }
    } catch (err) {
        console.error(err);
        res.status(500).send("erro on database");
    }
});


//showing the content and login for id secure
app.get('/room', async (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/look'); 
    }
    res.set('Cache-Control', 'no-cache, private, no-store, must-revalidate, max-stale=0, post-check=0, pre-check=0');
    const id = req.session.userId;
    const seed = req.session.seedName;
    try {
        //taking all diary related to that id
        const contentQuery = await pool.query('SELECT * FROM diary_entries WHERE diary_id = $1', [id]);
        //all diary object
        const allDiaries = contentQuery.rows; 
        //reducing to only name, content, and time made array
        const groupedData = allDiaries.reduce((acc, item) => {
        if (!acc[item.author_name]) {
            acc[item.author_name] = [];
        }
        acc[item.author_name].push({
            id:item.id,
            content: item.content_diary,
            time: item.created_at
            });
            return acc;
        }, {});
        //taking only name data
        const listNama = Object.keys(groupedData);
        console.log(groupedData)
        //showing all prev content
        res.render('user_seed_room', {listNama, allDiaries:groupedData, id, seed});
    } catch (err) {
        console.error(err);
        res.status(500).send("Terjadi kesalahan server");
    }
});


//adding new user
app.post('/add_user', async (req, res) => {
    const id = req.session.userId;
    const user_name_baru = req.body.user_name_baru; 
    if (!id) return res.redirect('/look');
    try {
        await pool.query(
            'INSERT INTO diary_entries (diary_id, author_name, content_diary) VALUES ($1, $2, $3)', 
            [id, user_name_baru, 'no record for this user yet.']
        );
        res.redirect('/room'); 
        
    } catch (err) {
        console.error(err);
        res.status(500).send("failed to add user");
    }
});


//deleted user
app.post('/delete_user', async (req, res) => {
    const id_session = req.session.userId;
    const nama_target = req.body.user_name_deleted; 
    if (!id_session) return res.redirect('/look');
    try {
        const result = await pool.query(
            'DELETE FROM diary_entries WHERE author_name = $1 AND diary_id = $2',
            [nama_target, id_session]
        );

        if (result.rowCount === 0) {
            console.log("User tidak ditemukan atau Anda tidak punya akses.");
        } else {
            console.log(`Berhasil menghapus ${result.rowCount} baris.`);
        }
        res.redirect('/room');
        
    } catch (err) {
        console.error(err);
        res.status(500).send("Terjadi kesalahan saat menghapus user.");
    }
});

//deleted single diary submit content
app.post('/hapus_content', async (req, res) => {
    const idTerpilih = req.body.id_diary;
    const contentQuery = await pool.query('DELETE FROM diary_entries WHERE id = $1', [idTerpilih]);
    res.redirect('/room')
});


//adding content
app.post('/add_content', async (req, res) => {
    const id_session = req.session.userId;
    const namaPenulis = req.body.author_name;
    const isiDiary = req.body.content_baru;
    const contentQuery =  await pool.query('INSERT INTO diary_entries (diary_id, author_name, content_diary) VALUES ($1, $2, $3)', [id_session, namaPenulis, isiDiary]);;
    res.redirect('/room')
});

//edited content each 
app.post('/edit_content', async (req, res) => {
    const id = req.body.id_diary;
    const user_input =req.body.edited_form;
    const contentQuery =  await pool.query('UPDATE diary_entries SET content_diary = $1, created_at = NOW() WHERE id = $2', [user_input, id]);
    res.redirect('/room')

});



//completely logout
app.get('/logout', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/look'); 
    }
    req.session.destroy((err) => {
        res.clearCookie('connect.sid'); 
        res.redirect('/look'); 
    });
});





app.listen(PORT, () => {
    console.log(`Server is running`);
});